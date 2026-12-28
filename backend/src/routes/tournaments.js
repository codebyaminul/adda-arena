// Tournaments and their teams: FR-27, FR-28, FR-29. The rules are in services/tournaments.js.
import { Router } from 'express'
import { AppError } from '../errors.js'
import { requireLogin, requireRole } from '../middleware/auth.js'
import { checkBody, idField, z } from '../middleware/validate.js'
import { addDays } from '../services/dates.js'
import {
  addTournament, changeTeam, changeTournament, deleteTournament, getTournament, listTeams, listTournaments, registerTeam,
} from '../services/tournaments.js'

const router = Router()
const staffOnly = [requireLogin, requireRole('manager', 'admin')]

// The number in the address, for example 3 in /tournaments/3
function idFrom(req) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) throw new AppError(404, 'This page was not found.')
  return id
}

// ---------- EVERYBODY ----------

router.get('/', async (req, res) => {
  res.json(await listTournaments())
})

// Like requireLogin, but a visitor without an account may continue. Then req.user stays empty.
async function loginIfPossible(req, res, next) {
  if (req.headers.authorization) await requireLogin(req, res, () => {}).catch(() => {})
  next()
}

// A visitor sees approved teams. A player also sees their own team. The café sees all teams.
router.get('/:id', loginIfPossible, async (req, res) => {
  const tournament = await getTournament(idFrom(req))
  const teams = await listTeams(tournament.id)
  const isStaff = req.user?.role === 'manager' || req.user?.role === 'admin'
  const visible = teams.filter((team) => isStaff || team.status === 'approved' || team.captain_id === req.user?.id)
  res.json({ ...tournament, teams: visible })
})

// ---------- PLAYER ----------

const newTeam = z.object({
  team_name: z.string('Write a team name.').trim().min(2, 'Team name needs at least 2 letters.').max(40, 'Team name can have 40 letters at most.'),
})
router.post('/:id/teams', requireLogin, requireRole('player'), checkBody(newTeam), async (req, res) => {
  res.json(await registerTeam(idFrom(req), req.user.id, req.body.team_name))
})

// ---------- MANAGER AND ADMIN ----------

// Accepts "2027-01-08T16:00" from the form and turns it into "2027-01-08 16:00:00" for MySQL
const startField = z
  .string('Choose a start time.')
  .regex(/^\d{4}-\d{2}-\d{2}[T ]([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Choose a start time.')
  .refine((text) => addDays(text.slice(0, 10), 0) === text.slice(0, 10), 'This day does not exist.') // for example 31 February
  .transform((text) => `${text.slice(0, 10)} ${text.slice(11, 16)}:00`)

const tournamentShape = z.object({
  game_id: idField,
  title: z.string('Write a title.').trim().min(3, 'Title needs at least 3 letters.').max(80, 'Title can have 80 letters at most.'),
  starts_at: startField,
  max_teams: z.number('Write how many teams can join.').int('Teams must be a whole number.').min(2, 'A tournament needs at least 2 teams.').max(128, '128 teams at most.'),
  entry_fee: z.number('Write the entry fee, or 0.').int('Entry fee must be whole taka.').min(0, 'Entry fee cannot be below 0.').max(100000, 'Entry fee is too high.'),
  prize: z.string('Write the prize.').trim().min(2, 'Prize needs at least 2 letters.').max(100, 'Prize can have 100 letters at most.'),
  status: z.enum(['open', 'finished', 'cancelled'], 'Choose a status.'),
})

router.post('/', staffOnly, checkBody(tournamentShape), async (req, res) => {
  res.json(await addTournament(req.body))
})

// This one stands before "/:id" so it is easy to see that "teams" is not a tournament number
const teamChange = z.object({
  status: z.enum(['pending', 'approved', 'rejected'], 'Choose approved or rejected.'),
  fee_paid: z.boolean('Say if the fee is paid.'),
})
router.put('/teams/:id', staffOnly, checkBody(teamChange), async (req, res) => {
  res.json(await changeTeam(idFrom(req), req.body))
})

router.put('/:id', staffOnly, checkBody(tournamentShape), async (req, res) => {
  res.json(await changeTournament(idFrom(req), req.body))
})

router.delete('/:id', staffOnly, async (req, res) => {
  await deleteTournament(idFrom(req))
  res.json({ ok: true })
})

export default router
