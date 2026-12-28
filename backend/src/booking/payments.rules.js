// The payment rules: price after discount, starting a payment, and what happens when it succeeds or fails.
// It works the same for the demo payment page and for SSLCommerz.
//
// The order is always:
//   startPayment   -> the player sees a payment page
//   confirmPayment -> the money arrived, the booking is confirmed
//   failPayment    -> no money, the seats stay held so the player can try again
import { randomBytes } from 'node:crypto'
import { query, transaction } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { endOldHolds } from './bookings.rules.js'
import { today } from '../shared/dates.js'
import { createSession, gatewayIsOn } from './sslcommerz.js'

// FR-18: every 100 points take 50 taka off
const POINTS_STEP = 100
const TAKA_PER_STEP = 50

// ---------- PRICE ----------

// FR-17: finds the coupon, or explains why it cannot be used. No code gives null.
async function findCoupon(run, code) {
  if (code === '') return null
  const [coupon] = await run('SELECT * FROM coupons WHERE code = ?', [code])
  if (!coupon) throw new AppError(400, 'This promo code does not exist. Check the spelling.')
  if (!coupon.is_active) throw new AppError(400, 'This promo code is turned off.')
  if (coupon.expires_on < today()) throw new AppError(400, 'This promo code has expired.') // both are text like "2027-01-08"
  return coupon
}

// The promo code comes off first, then the points.
// "run" is query() or the run of a transaction. "points" is how many points the player has.
export async function getQuote(run, seatPrice, points, couponCode, usePoints) {
  const coupon = await findCoupon(run, couponCode)
  const couponOff = coupon ? Math.floor((seatPrice * coupon.percent_off) / 100) : 0
  const priceLeft = seatPrice - couponOff

  let steps = 0
  if (usePoints) {
    const stepsPlayerHas = Math.floor(points / POINTS_STEP)       // 240 points are 2 whole hundreds
    const stepsThatFit = Math.floor(priceLeft / TAKA_PER_STEP)    // never more than the price
    steps = Math.min(stepsPlayerHas, stepsThatFit)
  }
  const pointsOff = steps * TAKA_PER_STEP

  return {
    seat_price: seatPrice,
    coupon_off: couponOff,
    points_off: pointsOff,
    points_used: steps * POINTS_STEP,
    total: priceLeft - pointsOff,
  }
}

// ---------- START ----------

// FR-15: saves the final price and makes a payment that waits for money.
// Returns the address where the browser goes next.
export async function startPayment(bookingId, user, couponCode, usePoints) {
  const payment = await transaction(async (run) => {
    // FOR UPDATE locks the row. A second click or a second browser tab must wait here until we are done.
    // Everyone locks the booking first and the user second, so two people never wait for each other.
    const [booking] = await run(
      'SELECT id, user_id, status, points_used, hold_until > NOW() AS has_time FROM bookings WHERE id = ? FOR UPDATE', [bookingId])
    if (!booking) throw new AppError(404, 'This booking was not found.')
    if (booking.user_id !== user.id) throw new AppError(403, 'This booking belongs to someone else.')
    if (booking.status === 'confirmed' || booking.status === 'completed') throw new AppError(409, 'This booking is already paid.')
    if (booking.status !== 'pending' || !booking.has_time) {
      throw new AppError(409, 'Your 10 minutes are over and the seats are free again. Pick your seats once more.')
    }

    // The points of an earlier try go back to the player first, then we count again
    const [player] = await run('SELECT points FROM users WHERE id = ? FOR UPDATE', [user.id])
    const points = player.points + booking.points_used

    // The price is always counted here. A price sent by the browser could be changed by anyone.
    const [seats] = await run('SELECT SUM(price) AS price FROM booking_seats WHERE booking_id = ?', [bookingId])
    const quote = await getQuote(run, seats.price, points, couponCode, usePoints)
    const coupon = await findCoupon(run, couponCode)

    await run('UPDATE users SET points = ? WHERE id = ?', [points - quote.points_used, user.id])
    await run('UPDATE bookings SET coupon_id = ?, points_used = ?, total = ? WHERE id = ?',
      [coupon ? coupon.id : null, quote.points_used, quote.total, bookingId])

    // Payment pages that are still open from an earlier try are no longer valid
    await run("UPDATE transactions SET status = 'failed' WHERE booking_id = ? AND type = 'payment' AND status = 'pending'", [bookingId])

    // Nothing left to pay: confirm at once
    if (quote.total === 0) {
      await run("UPDATE bookings SET status = 'confirmed', hold_until = NULL WHERE id = ?", [bookingId])
      return null
    }

    // FR-16: a random number that nobody can guess is the name of this payment
    const ref = 'PAY-' + randomBytes(12).toString('hex')
    await run(
      "INSERT INTO transactions (booking_id, type, amount, method, gateway_ref, status) VALUES (?, 'payment', ?, 'online', ?, 'pending')",
      [bookingId, quote.total, ref])
    return { ref, amount: quote.total }
  })

  if (payment === null) return `/bookings/${bookingId}`
  if (!gatewayIsOn()) return `/pay/${payment.ref}`

  // We ask SSLCommerz after the transaction, so no row stays locked while we wait for the internet
  try {
    return await createSession(payment.ref, payment.amount, user)
  } catch (error) {
    console.error('SSLCommerz did not open a payment page:', error.message)
    await failPayment(payment.ref)
    throw new AppError(409, 'The payment page did not open. Try again in a minute.')
  }
}

// ---------- FINISH ----------

export async function findPayment(ref) {
  const [payment] = await query(
    `SELECT t.id, t.booking_id, t.amount, t.status, b.code AS booking_code, b.user_id
     FROM transactions t JOIN bookings b ON b.id = t.booking_id
     WHERE t.gateway_ref = ? AND t.type = 'payment'`, [ref])
  if (!payment) throw new AppError(404, 'This payment was not found.')
  return payment
}

// The money arrived. Safe to call twice: the second call changes nothing.
export async function confirmPayment(ref) {
  const { booking_id } = await findPayment(ref)
  await endOldHolds() // FR-12: if the 10 minutes are over, the booking is cancelled before we look at it

  await transaction(async (run) => {
    // Lock the booking first, then the payment (the same order as in startPayment)
    const [booking] = await run('SELECT id, status, total FROM bookings WHERE id = ? FOR UPDATE', [booking_id])
    const [payment] = await run('SELECT id, amount, status FROM transactions WHERE gateway_ref = ? FOR UPDATE', [ref])
    if (payment.status === 'success') return // we were here before

    await run("UPDATE transactions SET status = 'success' WHERE id = ?", [payment.id])

    // Normal case: the booking still waits for exactly this amount
    if (booking.status === 'pending' && payment.amount === booking.total) {
      await run("UPDATE bookings SET status = 'confirmed', hold_until = NULL WHERE id = ?", [booking.id])
      await run("UPDATE transactions SET status = 'failed' WHERE booking_id = ? AND type = 'payment' AND status = 'pending'", [booking.id])
      return
    }

    // The money came, but it cannot be used: the hold ended while the player was paying,
    // the booking is already paid, or the price was changed in another tab. All of it goes back.
    await run("INSERT INTO transactions (booking_id, type, amount, method, status) VALUES (?, 'refund', ?, 'online', 'success')",
      [booking.id, payment.amount])
  })
  return booking_id
}

// No money came. The booking stays pending, so the player can try again while there is time left.
export async function failPayment(ref) {
  const { booking_id } = await findPayment(ref)
  await query("UPDATE transactions SET status = 'failed' WHERE gateway_ref = ? AND status = 'pending'", [ref])
  return booking_id
}
