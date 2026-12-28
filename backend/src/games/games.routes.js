// FR-04: everyone can see, search and open games.
// FR-06: the admin can add, edit and delete them.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { checkBody, idField, z } from '../shared/check-form.js'
import { findGames } from './games.rules.js'
import { readId } from '../shared/check-address.js'

const router = Router()

// ---------- FR-04: read ----------

router.get('/', async (req, res) => {
  const { search, zone_id: zoneId } = req.query // both can be missing

  // Start with the active games, then add one more condition for each filter
  let where = 'g.is_active = 1'
  const values = []

  if (search) {
    // INSTR gives the place of the word in the text, or 0 if it is not there
    where += ' AND (INSTR(g.name, ?) > 0 OR INSTR(g.genre, ?) > 0)'
    const word = String(search).trim().slice(0, 80)
    values.push(word, word)
  }
  if (zoneId) {
    const zone = idField.safeParse(zoneId)
    if (!zone.success) throw new AppError(400, 'Choose a zone from the list.')
    where += ' AND g.zone_id = ?'
    values.push(zone.data)
  }
  res.json(await findGames(where, values))
})

// This must stand above '/:id', or the word "all" would be read as an id
router.get('/all', requireLogin, requireRole('admin'), async (req, res) => {
  res.json(await findGames('1 = 1')) // always true, so hidden games come too
})

router.get('/:id', async (req, res) => {
  const [game] = await findGames('g.id = ? AND g.is_active = 1', [readId(req.params.id)])
  if (!game) throw new AppError(404, 'This game was not found.')
  res.json(game)
})

router.get('/:id/reviews', async (req, res) => {
  // Everyone can read reviews, so only the first name of the player is shown
  res.json(await query(
    `SELECT r.id, r.stars, r.comment, SUBSTRING_INDEX(u.name, ' ', 1) AS player, b.play_date
     FROM reviews r
     JOIN bookings b ON b.id = r.booking_id
     JOIN users u ON u.id = b.user_id
     WHERE r.game_id = ?
     ORDER BY r.id DESC`, [readId(req.params.id)]))
})

// ---------- FR-06: add, edit, delete ----------

// Our own photo like /photos/lan.jpg, or an image from another site that starts with https://
const photoRule = /^(\/photos\/[a-z0-9-]+\.jpg|https:\/\/[^\s"'<>]+\.[^\s"'<>]+)$/i

const gameShape = z.object({
  zone_id: idField,
  name: z.string('Enter the name of the game.').trim()
    .min(2, 'Name needs at least 2 letters.')
    .max(80, 'Name can have at most 80 letters.'),
  genre: z.string('Enter the type of game.').trim()
    .min(2, 'Type needs at least 2 letters.')
    .max(40, 'Type can have at most 40 letters.'),
  team_size: z.coerce.number('Enter how many players.')
    .int('Players must be a whole number.')
    .min(2, 'Players must be from 2 to 10.')
    .max(10, 'Players must be from 2 to 10.'),
  photo: z.string('Choose a photo.').trim()
    .max(200, 'The photo address can have at most 200 characters.')
    .regex(photoRule, 'Choose a photo from the list, or enter an address that starts with https://'),
  description: z.string('Enter a description.').trim()
    .min(10, 'Description needs at least 10 letters.')
    .max(500, 'Description can have at most 500 letters.'),
  is_active: z.boolean('Choose if players can see the game.'),
})

async function checkZone(zoneId) {
  const [zone] = await query('SELECT id FROM zones WHERE id = ?', [zoneId])
  if (!zone) throw new AppError(400, 'Choose a zone from the list.')
}

router.post('/', requireLogin, requireRole('admin'), checkBody(gameShape), async (req, res) => {
  const game = req.body
  await checkZone(game.zone_id)
  const result = await query(
    `INSERT INTO games (zone_id, name, genre, team_size, photo, description, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [game.zone_id, game.name, game.genre, game.team_size, game.photo, game.description, game.is_active])
  const [saved] = await findGames('g.id = ?', [result.insertId])
  res.status(201).json(saved)
})

router.put('/:id', requireLogin, requireRole('admin'), checkBody(gameShape), async (req, res) => {
  const id = readId(req.params.id)
  const game = req.body
  await checkZone(game.zone_id)
  await query(
    `UPDATE games SET zone_id = ?, name = ?, genre = ?, team_size = ?, photo = ?, description = ?, is_active = ?
     WHERE id = ?`,
    [game.zone_id, game.name, game.genre, game.team_size, game.photo, game.description, game.is_active, id])
  const [saved] = await findGames('g.id = ?', [id])
  if (!saved) throw new AppError(404, 'This game was not found.')
  res.json(saved)
})

// "Delete" only hides the game. Old reviews, squads and tournaments still point to it.
router.delete('/:id', requireLogin, requireRole('admin'), async (req, res) => {
  const result = await query('UPDATE games SET is_active = 0 WHERE id = ?', [readId(req.params.id)])
  if (result.affectedRows === 0) throw new AppError(404, 'This game was not found.')
  res.json({ ok: true })
})

export default router
