// The booking rules. Online booking, walk-ins and blocked seats all use this file,
// so the rules are written only once.
import { randomInt } from 'node:crypto'
import { query, transaction } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { addDays, hasStarted, partOfDay, today } from '../shared/dates.js'
import { priceFor } from './prices.rules.js'

export const HOLD_MINUTES = 10        // FR-12
export const BOOK_AHEAD_DAYS = 7
export const PLAYER_REFUND = 60       // FR-19: percent when the player cancels
export const CAFE_REFUND = 100        // FR-20: percent when the café cancels

// ---------- READ ----------

// FR-12: end every unpaid booking whose 10 minutes are over.
// We call this before showing free seats and before making a booking.
export async function endOldHolds() {
  const old = await query("SELECT id FROM bookings WHERE status = 'pending' AND hold_until < NOW()")
  for (const booking of old) {
    await transaction((run) => releaseBooking(run, booking.id, 'pending'))
  }
}

// FR-07: free seats for each slot and zone on one day
export async function getFreeSlots(date) {
  await endOldHolds()
  const zones = await query('SELECT * FROM zones ORDER BY id')
  const slots = await query('SELECT * FROM slots ORDER BY start_time')
  const totals = await query('SELECT zone_id, COUNT(*) AS total FROM seats GROUP BY zone_id')
  const taken = await query(
    `SELECT bs.slot_id, s.zone_id, COUNT(*) AS taken
     FROM booking_seats bs JOIN seats s ON s.id = bs.seat_id
     WHERE bs.play_date = ? AND bs.is_active = 1
     GROUP BY bs.slot_id, s.zone_id`, [date])

  return slots.map((slot) => ({
    ...slot,
    part_of_day: partOfDay(slot.start_time),
    has_started: hasStarted(date, slot.start_time),
    zones: zones.map((zone) => {
      const total = totals.find((t) => t.zone_id === zone.id)?.total ?? 0
      const used = taken.find((t) => t.slot_id === slot.id && t.zone_id === zone.id)?.taken ?? 0
      return { zone_id: zone.id, zone_name: zone.name, price: priceFor(zone, slot, date), free: total - used, total }
    }),
  }))
}

// Every seat of one zone, with is_free for one day and slot
export async function getSeats(date, slotId, zoneId) {
  await endOldHolds()
  const [zone] = await query('SELECT * FROM zones WHERE id = ?', [zoneId])
  const [slot] = await query('SELECT * FROM slots WHERE id = ?', [slotId])
  if (!zone || !slot) throw new AppError(404, 'This zone or time does not exist.')

  const seats = await query(
    `SELECT s.id, s.label, bs.id IS NULL AS is_free
     FROM seats s
     LEFT JOIN booking_seats bs ON bs.seat_id = s.id AND bs.play_date = ? AND bs.slot_id = ? AND bs.is_active = 1
     WHERE s.zone_id = ? ORDER BY s.id`, [date, slotId, zoneId])
  return { price: priceFor(zone, slot, date), seats: seats.map((s) => ({ ...s, is_free: Boolean(s.is_free) })) }
}

// Bookings with everything a page needs. "where" is SQL written by us, never by the user.
// Example: findBookings('b.user_id = ?', [5])
export async function findBookings(where, values, order = 'b.play_date DESC, sl.start_time DESC, b.id DESC') {
  const rows = await query(
    `SELECT b.id, b.code, b.user_id, b.type, b.status, b.play_date, b.slot_id, b.total, b.points_used,
       b.hold_until, b.checked_in_at, sl.start_time, sl.end_time, c.code AS coupon_code,
       COALESCE(u.name, b.customer_name) AS customer,
       (SELECT GROUP_CONCAT(s.label ORDER BY s.id SEPARATOR ', ') FROM booking_seats bs JOIN seats s ON s.id = bs.seat_id WHERE bs.booking_id = b.id) AS seat_labels,
       (SELECT GROUP_CONCAT(DISTINCT z.name SEPARATOR ', ') FROM booking_seats bs JOIN seats s ON s.id = bs.seat_id JOIN zones z ON z.id = s.zone_id WHERE bs.booking_id = b.id) AS zone_name,
       (SELECT COALESCE(SUM(bs.price), 0) FROM booking_seats bs WHERE bs.booking_id = b.id) AS seat_price,
       (SELECT COALESCE(SUM(t.amount), 0) FROM transactions t WHERE t.booking_id = b.id AND t.type = 'payment' AND t.status = 'success') AS paid,
       (SELECT COALESCE(SUM(t.amount), 0) FROM transactions t WHERE t.booking_id = b.id AND t.type = 'refund' AND t.status <> 'failed') AS refunded,
       EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.id) AS is_reviewed
     FROM bookings b
     JOIN slots sl ON sl.id = b.slot_id
     LEFT JOIN users u ON u.id = b.user_id
     LEFT JOIN coupons c ON c.id = b.coupon_id
     WHERE ${where} ORDER BY ${order}`, values)

  return rows.map((b) => ({ ...b, is_reviewed: Boolean(b.is_reviewed), has_started: hasStarted(b.play_date, b.start_time) }))
}

export async function getBooking(id) {
  const [booking] = await findBookings('b.id = ?', [id])
  if (!booking) throw new AppError(404, 'This booking was not found.')
  return booking
}

// ---------- WRITE ----------

// A short code without letters that look alike (no 0, O, 1, I)
function makeCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'ADDA-'
  for (let i = 0; i < 5; i++) code += letters[randomInt(letters.length)]
  return code
}

// FR-10, FR-22, FR-23. type is 'online', 'walk_in' or 'block'.
export async function createBooking({ type, userId = null, customerName = null, date, slotId, seatIds }) {
  if (date < today() || date > addDays(today(), BOOK_AHEAD_DAYS)) {
    throw new AppError(400, `You can book from today up to ${BOOK_AHEAD_DAYS} days ahead.`)
  }
  await endOldHolds()

  const [slot] = await query('SELECT * FROM slots WHERE id = ?', [slotId])
  if (!slot) throw new AppError(404, 'This time does not exist.')

  // The desk may still sell a slot that is running now. Online booking may not.
  const over = type === 'online' ? hasStarted(date, slot.start_time) : hasStarted(date, slot.end_time)
  if (over) throw new AppError(400, 'This time has already started. Pick a later one.')

  const uniqueIds = [...new Set(seatIds)]
  const seats = await query(
    `SELECT s.id, z.price_day, z.price_night, z.weekend_extra FROM seats s JOIN zones z ON z.id = s.zone_id WHERE s.id IN (?)`, [uniqueIds])
  if (seats.length !== uniqueIds.length) throw new AppError(404, 'One of these seats does not exist.')

  const priced = seats.map((seat) => ({ id: seat.id, price: type === 'block' ? 0 : priceFor(seat, slot, date) }))
  const total = priced.reduce((sum, seat) => sum + seat.price, 0)

  try {
    const id = await transaction(async (run) => {
      const isOnline = type === 'online'
      const booking = await run(
        `INSERT INTO bookings (code, user_id, slot_id, play_date, type, status, customer_name, total, hold_until)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${isOnline ? `NOW() + INTERVAL ${HOLD_MINUTES} MINUTE` : 'NULL'})`,
        [makeCode(), userId, slotId, date, type, isOnline ? 'pending' : 'confirmed', customerName, total])

      for (const seat of priced) {
        // If someone else already has this seat, the unique rule in MySQL refuses this line
        await run('INSERT INTO booking_seats (booking_id, seat_id, play_date, slot_id, price) VALUES (?, ?, ?, ?, ?)',
          [booking.insertId, seat.id, date, slotId, seat.price])
      }
      if (type === 'walk_in') {
        await run("INSERT INTO transactions (booking_id, type, amount, method, status) VALUES (?, 'payment', ?, 'cash', 'success')",
          [booking.insertId, total])
      }
      return booking.insertId
    })
    return getBooking(id)
  } catch (error) {
    // FR-11: this is the double-booking check
    if (error.code === 'ER_DUP_ENTRY' || error.code === 'ER_LOCK_DEADLOCK') {
      throw new AppError(409, 'This seat was just taken. Pick another one.')
    }
    throw error
  }
}

// Marks a booking cancelled, frees its seats and gives used points back.
// Returns false if the booking was not in the expected status (someone else changed it first).
export async function releaseBooking(run, bookingId, expectedStatus) {
  const result = await run("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = ?", [bookingId, expectedStatus])
  if (result.affectedRows === 0) return false
  await run('UPDATE booking_seats SET is_active = NULL WHERE booking_id = ?', [bookingId])
  await run('UPDATE users u JOIN bookings b ON b.user_id = u.id SET u.points = u.points + b.points_used WHERE b.id = ?', [bookingId])
  return true
}

// FR-19, FR-20: cancel and save the refund. percent is 60 or 100.
export async function cancelBooking(bookingId, percent) {
  const booking = await getBooking(bookingId)
  if (booking.status !== 'pending' && booking.status !== 'confirmed') {
    throw new AppError(400, `This booking is already ${booking.status}.`)
  }
  if (booking.has_started) throw new AppError(400, 'This slot has already started, so it cannot be cancelled.')

  // Whole taka only: 60% of ৳95 is ৳57
  const refund = Math.floor(((booking.paid - booking.refunded) * percent) / 100)

  await transaction(async (run) => {
    const released = await releaseBooking(run, bookingId, booking.status)
    if (!released) throw new AppError(409, 'This booking was just changed. Refresh the page.')
    if (refund > 0) {
      const method = booking.type === 'walk_in' ? 'cash' : 'online'
      await run("INSERT INTO transactions (booking_id, type, amount, method, status) VALUES (?, 'refund', ?, ?, 'success')",
        [bookingId, refund, method])
    }
  })
  return { refund, booking: await getBooking(bookingId) }
}
