// Squad finder and squad chat: FR-24, FR-25, FR-26. The rules are in squads.rules.js.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { checkBody, dateField, idField, z } from '../shared/check-form.js'
import { closeSquad, findSquads, getSquad, joinRandomSquad, leaveSquad } from './squads.rules.js'

const router = Router()
router.use(requireLogin) // every address in this file needs login

const isStaff = (user) => user.role === 'manager' || user.role === 'admin'
const isMember = (squad, user) => squad.members.some((member) => member.id === user.id)

// Reads the squad from the address and checks that this person may see it.
// Squads and their chat are private: only members and the café can look.
async function squadForReader(req) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) throw new AppError(404, 'This squad was not found.')
  const squad = await getSquad(id)
  if (!isMember(squad, req.user) && !isStaff(req.user)) throw new AppError(403, 'Only members can open this squad.')
  return squad
}

// FR-24, FR-26: a player gets only their own squads, the café gets all of them
router.get('/', async (req, res) => {
  if (isStaff(req.user)) return res.json(await findSquads('1 = 1'))
  res.json(await findSquads('s.id IN (SELECT squad_id FROM squad_members WHERE user_id = ?)', [req.user.id]))
})

// FR-24
const wish = z.object({ game_id: idField, date: dateField, slot_id: idField })
router.post('/find', requireRole('player'), checkBody(wish), async (req, res) => {
  const { game_id, date, slot_id } = req.body
  res.json(await joinRandomSquad({ userId: req.user.id, gameId: game_id, date, slotId: slot_id }))
})

router.get('/:id', async (req, res) => {
  res.json(await squadForReader(req))
})

router.post('/:id/leave', async (req, res) => {
  const squad = await squadForReader(req)
  await leaveSquad(squad.id, req.user.id)
  res.json({ ok: true })
})

router.post('/:id/close', requireRole('manager', 'admin'), async (req, res) => {
  const squad = await squadForReader(req)
  res.json(await closeSquad(squad.id))
})

// ---------- CHAT (FR-25) ----------

const messageSql = `SELECT m.id, m.user_id, u.name, m.text, m.sent_at
  FROM messages m JOIN users u ON u.id = m.user_id`

// The page asks again every 3 seconds with ?after=, the number of the last message it has,
// so it gets only the new ones. The first time it gets the newest 200.
router.get('/:id/messages', async (req, res) => {
  const squad = await squadForReader(req)
  const after = Number(req.query.after ?? 0)
  if (!Number.isInteger(after) || after < 0) throw new AppError(400, 'after must be a message number.')
  const newestFirst = await query(
    `${messageSql} WHERE m.squad_id = ? AND m.id > ? ORDER BY m.id DESC LIMIT 200`, [squad.id, after])
  res.json(newestFirst.reverse()) // the page shows the oldest at the top
})

const newMessage = z.object({
  text: z.string('Write a message first.').trim().min(1, 'Write a message first.').max(300, 'A message can have 300 letters at most.'),
})
router.post('/:id/messages', checkBody(newMessage), async (req, res) => {
  const squad = await squadForReader(req)
  if (!isMember(squad, req.user)) throw new AppError(403, 'Only members can write in this chat.')
  if (squad.status === 'closed') throw new AppError(400, 'This squad is closed, so nobody can write in it.')

  // The text is saved exactly as written. React shows it as plain text, so tags like <script> do nothing.
  const saved = await query('INSERT INTO messages (squad_id, user_id, text) VALUES (?, ?, ?)', [squad.id, req.user.id, req.body.text])
  const [message] = await query(`${messageSql} WHERE m.id = ?`, [saved.insertId])
  res.json(message)
})

export default router
