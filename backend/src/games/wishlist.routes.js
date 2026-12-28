// FR-05: a player saves games to a wishlist. Each player sees only their own list,
// because the user id always comes from the login token, never from the browser.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { checkBody, idField, z } from '../shared/check-form.js'
import { findGames } from './games.rules.js'
import { readId } from '../shared/check-address.js'

const router = Router()

// Every address in this file needs a logged-in player
router.use(requireLogin, requireRole('player'))

router.get('/', async (req, res) => {
  res.json(await findGames(
    'g.is_active = 1 AND g.id IN (SELECT game_id FROM wishlist WHERE user_id = ?)', [req.user.id]))
})

router.post('/', checkBody(z.object({ game_id: idField })), async (req, res) => {
  const [game] = await findGames('g.id = ? AND g.is_active = 1', [req.body.game_id])
  if (!game) throw new AppError(404, 'This game was not found.')

  // IGNORE: if the game is already saved, MySQL skips the line and gives no error
  await query('INSERT IGNORE INTO wishlist (user_id, game_id) VALUES (?, ?)', [req.user.id, game.id])
  res.status(201).json({ ok: true })
})

router.delete('/:gameId', async (req, res) => {
  await query('DELETE FROM wishlist WHERE user_id = ? AND game_id = ?', [req.user.id, readId(req.params.gameId)])
  res.json({ ok: true })
})

export default router
