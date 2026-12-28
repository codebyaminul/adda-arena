// The front desk: today's bookings, check-in, walk-ins, blocked seats and cancelling.
// Managers and admins can use every address in this file.
import { Router } from 'express'
import { transaction } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { readId, readQuery } from '../shared/check-address.js'
import { checkBody, dateField, idField, z } from '../shared/check-form.js'
import { cancelBooking, CAFE_REFUND, createBooking, endOldHolds, findBookings, getBooking } from '../booking/bookings.rules.js'
import { today } from '../shared/dates.js'

const CHECK_IN_EARLY_MINUTES = 30
const TAKA_PER_POINT = 10 // FR-18: 1 point for every ৳10 paid

const router = Router()
router.use(requireLogin, requireRole('manager', 'admin')) // FR-02: works for all routes below

// Capital letters and no spaces around it, so "adda-7kq2m " also works
const codeField = z.string('Type the booking code.').trim().toUpperCase()
  .min(1, 'Type the booking code.').max(12, 'A booking code looks like ADDA-7KQ2M.')

// ---------- READ ----------

// All bookings of one day, earliest time first
router.get('/bookings', async (req, res) => {
  const { date } = readQuery(z.object({ date: dateField }), req)
  await endOldHolds() // so an unpaid booking that ran out shows as cancelled
  res.json(await findBookings('b.play_date = ?', [date], 'sl.start_time, b.id'))
})

async function findByCode(code) {
  const [booking] = await findBookings('b.code = ?', [code])
  if (!booking) throw new AppError(404, `There is no booking with the code ${code}.`)
  return booking
}

router.get('/find', async (req, res) => {
  const { code } = readQuery(z.object({ code: codeField }), req)
  await endOldHolds()
  res.json(await findByCode(code))
})

// ---------- CHECK-IN (FR-21) ----------

// A Date object as "5:30 PM", for the messages below
const clock = (date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

// Stops with a clear message when this booking cannot be checked in now
function mustBeReadyForCheckIn(booking) {
  if (booking.type === 'block') throw new AppError(400, 'This code is for a blocked seat, not for a customer.')
  if (booking.status === 'completed') throw new AppError(409, 'This booking is already checked in.')
  if (booking.status === 'cancelled') throw new AppError(400, 'This booking was cancelled.')
  if (booking.status === 'pending') throw new AppError(400, 'This booking is not paid yet.')
  if (booking.play_date !== today()) throw new AppError(400, `This booking is for ${booking.play_date}, not for today.`)

  const now = new Date()
  const opens = new Date(`${booking.play_date}T${booking.start_time}`)
  opens.setMinutes(opens.getMinutes() - CHECK_IN_EARLY_MINUTES)
  const ends = new Date(`${booking.play_date}T${booking.end_time}`)
  if (now < opens) throw new AppError(400, `Too early. Check-in for this booking opens at ${clock(opens)}.`)
  if (now >= ends) throw new AppError(400, `This booking ended at ${clock(ends)}, so check-in is closed.`)
}

router.post('/check-in', checkBody(z.object({ code: codeField })), async (req, res) => {
  const booking = await findByCode(req.body.code)
  mustBeReadyForCheckIn(booking)

  // Walk-in customers have no account, so they get no points
  const points = booking.user_id ? Math.floor(booking.paid / TAKA_PER_POINT) : 0

  await transaction(async (run) => {
    // "AND status = 'confirmed'" is the important part. If two managers press at the same moment,
    // MySQL lets one of them go first. The second one then changes 0 rows and stops here.
    const result = await run(
      "UPDATE bookings SET status = 'completed', checked_in_at = NOW() WHERE id = ? AND status = 'confirmed'", [booking.id])
    if (result.affectedRows === 0) throw new AppError(409, 'Someone just checked in or cancelled this booking.')
    if (points > 0) await run('UPDATE users SET points = points + ? WHERE id = ?', [points, booking.user_id])
  })
  res.json({ booking: await getBooking(booking.id), points })
})

// ---------- WALK-IN (FR-22) AND BLOCKED SEAT (FR-23) ----------

// Both forms send the same time and seats
const place = {
  date: dateField,
  slot_id: idField,
  seat_ids: z.array(idField, 'Pick at least one seat.').min(1, 'Pick at least one seat.').max(30, 'Pick 30 seats or fewer.'),
}

const walkInForm = z.object({
  customer_name: z.string('Type the name of the customer.').trim()
    .min(2, 'The name needs at least 2 letters.').max(60, 'The name can have up to 60 letters.'),
  ...place,
})

const blockForm = z.object({
  reason: z.string('Type why the seat is blocked.').trim()
    .min(3, 'The reason needs at least 3 letters.').max(60, 'The reason can have up to 60 letters.'),
  ...place,
})

// createBooking also saves the cash payment of a walk-in
router.post('/walk-in', checkBody(walkInForm), async (req, res) => {
  const { customer_name, date, slot_id, seat_ids } = req.body
  res.status(201).json(await createBooking({
    type: 'walk_in', customerName: customer_name, date, slotId: slot_id, seatIds: seat_ids,
  }))
})

// A blocked seat is saved as a booking with price 0. The reason goes where the customer name goes.
router.post('/block', checkBody(blockForm), async (req, res) => {
  const { reason, date, slot_id, seat_ids } = req.body
  res.status(201).json(await createBooking({
    type: 'block', customerName: reason, date, slotId: slot_id, seatIds: seat_ids,
  }))
})

// ---------- CANCEL (FR-20) ----------

// The café cancels, so the customer gets 100% back. This also unblocks a blocked seat.
router.post('/bookings/:id/cancel', async (req, res) => {
  const id = readId(req.params.id, 'This booking was not found.')
  res.json(await cancelBooking(id, CAFE_REFUND))
})

export default router
