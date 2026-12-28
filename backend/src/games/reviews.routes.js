// FR-30: a player can review a game only after a completed booking, once for each booking.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { checkBody, idField, z } from '../shared/check-form.js'

const router = Router()

const SQUAD_ROOM = 3 // the id of the Squad room. It has no games of its own, any game can be played there.

const reviewShape = z.object({
  booking_id: idField,
  game_id: idField,
  stars: z.coerce.number('Choose 1 to 5 stars.')
    .int('Choose 1 to 5 stars.').min(1, 'Choose 1 to 5 stars.').max(5, 'Choose 1 to 5 stars.'),
  comment: z.string('Write a short comment.').trim()
    .min(5, 'Comment needs at least 5 letters.')
    .max(500, 'Comment can have at most 500 letters.'),
})

router.post('/', requireLogin, requireRole('player'), checkBody(reviewShape), async (req, res) => {
  const { booking_id: bookingId, game_id: gameId, stars, comment } = req.body

  // 1. The booking must exist, belong to this player and be finished
  const [booking] = await query('SELECT user_id, status FROM bookings WHERE id = ?', [bookingId])
  if (!booking) throw new AppError(404, 'This booking was not found.')
  if (booking.user_id !== req.user.id) throw new AppError(403, 'You can review only your own booking.')
  if (booking.status !== 'completed') throw new AppError(400, 'You can write a review after you have played.')

  // 2. The game must be one that is played in a zone of this booking
  const [game] = await query('SELECT zone_id FROM games WHERE id = ? AND is_active = 1', [gameId])
  if (!game) throw new AppError(404, 'This game was not found.')

  const zones = await query(
    `SELECT DISTINCT s.zone_id FROM booking_seats bs JOIN seats s ON s.id = bs.seat_id WHERE bs.booking_id = ?`, [bookingId])
  const fits = zones.some((zone) => zone.zone_id === game.zone_id || zone.zone_id === SQUAD_ROOM)
  if (!fits) throw new AppError(400, 'This game is not in the zone you booked. Choose another game.')

  // 3. Save it. booking_id is UNIQUE in the table, so a second review is refused by MySQL.
  try {
    await query('INSERT INTO reviews (booking_id, game_id, stars, comment) VALUES (?, ?, ?, ?)',
      [bookingId, gameId, stars, comment])
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new AppError(409, 'You have already reviewed this booking.')
    throw error
  }
  res.status(201).json({ ok: true })
})

export default router
