// Free seats, making a booking, my bookings, price check and cancelling.
// The rules themselves are in services/bookings.js. This file checks who is asking and what they sent.
import { Router } from 'express'
import { query } from '../db.js'
import { AppError } from '../errors.js'
import { requireLogin, requireRole } from '../middleware/auth.js'
import { checkBody, dateField, idField, z } from '../middleware/validate.js'
import {
  PLAYER_REFUND, cancelBooking, createBooking, endOldHolds, findBookings, getBooking, getFreeSlots, getSeats,
} from '../services/bookings.js'
import { toDateText } from '../services/dates.js'
import { getQuote } from '../services/payments.js'

const router = Router()

const MAX_SEATS = 10 // in one booking

// dateField only checks the look of the text. This also refuses a day that does not exist, like 2027-02-31.
const realDate = dateField.refine((text) => toDateText(new Date(text + 'T00:00:00')) === text, 'Choose a date.')

// Checks the part of the address after the "?". Works like checkBody.
function checkQuery(shape, values) {
  const result = shape.safeParse(values)
  if (!result.success) throw new AppError(400, result.error.issues[0].message)
  return result.data
}

// Finds the booking from the address, for example /bookings/12
async function bookingFromAddress(req) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, 'This booking was not found.')
  await endOldHolds() // FR-12: so an unpaid booking that ran out is shown as cancelled
  return getBooking(id)
}

function mustBeOwner(booking, user) {
  if (booking.user_id !== user.id) throw new AppError(403, 'This booking belongs to someone else.')
}

// ---------- Everyone ----------

// FR-07: free seats of one day
router.get('/free', async (req, res) => {
  const { date } = checkQuery(z.object({ date: realDate }), req.query)
  res.json(await getFreeSlots(date))
})

// FR-07: every seat of one zone, free or taken
router.get('/seats', async (req, res) => {
  const { date, slot_id, zone_id } = checkQuery(z.object({ date: realDate, slot_id: idField, zone_id: idField }), req.query)
  res.json(await getSeats(date, slot_id, zone_id))
})

// ---------- Players ----------

const newBooking = z.object({
  date: realDate,
  slot_id: idField,
  seat_ids: z.array(idField, 'Pick at least one seat.')
    .min(1, 'Pick at least one seat.')
    .max(MAX_SEATS, `You can book at most ${MAX_SEATS} seats at once.`),
})

// FR-10: hold the seats for 10 minutes
router.post('/', requireLogin, requireRole('player'), checkBody(newBooking), async (req, res) => {
  const { date, slot_id, seat_ids } = req.body
  res.json(await createBooking({ type: 'online', userId: req.user.id, date, slotId: slot_id, seatIds: seat_ids }))
})

// FR-13: only the player's own bookings
router.get('/', requireLogin, requireRole('player'), async (req, res) => {
  await endOldHolds()
  res.json(await findBookings('b.user_id = ?', [req.user.id]))
})

// One booking with its payments and refunds. Staff may open every booking.
router.get('/:id', requireLogin, async (req, res) => {
  const booking = await bookingFromAddress(req)
  if (req.user.role === 'player') mustBeOwner(booking, req.user)

  const transactions = await query(
    `SELECT id, booking_id, type, amount, method, gateway_ref, status, created_at
     FROM transactions WHERE booking_id = ? ORDER BY id`, [booking.id])
  res.json({
    ...booking,
    transactions: transactions.map((t) => ({ ...t, booking_code: booking.code, customer: booking.customer })),
  })
})

// The player's choice at checkout. The payment route uses the same two fields.
export const discountFields = {
  coupon: z.string('Type a promo code.').trim().max(20, 'This promo code is too long.').default(''),
  use_points: z.boolean('Choose if you want to use points.').default(false),
}

// FR-17, FR-18: what would it cost with this promo code and these points? Saves nothing.
router.post('/:id/quote', requireLogin, checkBody(z.object(discountFields)), async (req, res) => {
  const booking = await bookingFromAddress(req)
  mustBeOwner(booking, req.user)
  if (booking.status !== 'pending') throw new AppError(400, 'This booking is not waiting for a payment.')

  // Points taken by an earlier try will be given back first, so they count as the player's points
  const points = req.user.points + booking.points_used
  res.json(await getQuote(query, booking.seat_price, points, req.body.coupon, req.body.use_points))
})

// FR-19: the player gets 60% back
router.post('/:id/cancel', requireLogin, async (req, res) => {
  const booking = await bookingFromAddress(req)
  mustBeOwner(booking, req.user)
  res.json(await cancelBooking(booking.id, PLAYER_REFUND))
})

export default router
