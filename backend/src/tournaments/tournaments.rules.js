// The tournament rules (FR-27, FR-28, FR-29).
import { query, transaction } from '../shared/db.js'
import { AppError } from '../shared/errors.js'

// "2027-01-08 16:00:00" is a time in the past?
const isPast = (dateTime) => new Date(dateTime.replace(' ', 'T')) <= new Date()

// ---------- READ ----------

// team_count has approved and pending teams. A rejected team gives its place back.
const tournamentSql = `SELECT t.id, t.game_id, g.name AS game_name, t.title, t.starts_at, t.max_teams,
    (SELECT COUNT(*) FROM tournament_teams tt WHERE tt.tournament_id = t.id AND tt.status <> 'rejected') AS team_count,
    t.entry_fee, t.prize, t.status
  FROM tournaments t JOIN games g ON g.id = t.game_id`

export const listTournaments = () => query(`${tournamentSql} ORDER BY t.starts_at DESC, t.id DESC`)

export async function getTournament(id) {
  const [tournament] = await query(`${tournamentSql} WHERE t.id = ?`, [id])
  if (!tournament) throw new AppError(404, 'This tournament was not found.')
  return tournament
}

const teamSql = `SELECT tt.id, tt.tournament_id, tt.captain_id, u.name AS captain, tt.team_name, tt.status, tt.fee_paid
  FROM tournament_teams tt JOIN users u ON u.id = tt.captain_id`

// MySQL gives 0 or 1, the pages want true or false
const tidyTeam = (team) => ({ ...team, fee_paid: Boolean(team.fee_paid) })

export const listTeams = async (tournamentId) =>
  (await query(`${teamSql} WHERE tt.tournament_id = ? ORDER BY tt.id`, [tournamentId])).map(tidyTeam)

export async function getTeam(id) {
  const [team] = await query(`${teamSql} WHERE tt.id = ?`, [id])
  if (!team) throw new AppError(404, 'This team was not found.')
  return tidyTeam(team)
}

// ---------- WRITE ----------

// Locks one tournament until the transaction ends, so two people cannot take the last place
// together. It must be the first command, so that everything after it reads fresh data.
async function lockTournament(run, id) {
  const [tournament] = await run('SELECT * FROM tournaments WHERE id = ? FOR UPDATE', [id])
  if (!tournament) throw new AppError(404, 'This tournament was not found.')
  return tournament
}

// How many places are used: approved and pending teams
async function countTeams(run, tournamentId) {
  const [row] = await run(
    "SELECT COUNT(*) AS total FROM tournament_teams WHERE tournament_id = ? AND status <> 'rejected'", [tournamentId])
  return row.total
}

async function checkGame(gameId) {
  const [game] = await query('SELECT id FROM games WHERE id = ?', [gameId])
  if (!game) throw new AppError(400, 'Choose a game from the list.')
}

export async function addTournament(data) {
  await checkGame(data.game_id)
  if (isPast(data.starts_at)) throw new AppError(400, 'Choose a start time in the future.')
  const result = await query('INSERT INTO tournaments SET ?', [data]) // SET ? fills column = value pairs
  return getTournament(result.insertId)
}

export async function changeTournament(id, data) {
  await checkGame(data.game_id)
  await transaction(async (run) => {
    const old = await lockTournament(run, id)
    // The time may stay in the past (to fix a prize later), but a new time must be in the future
    if (data.starts_at !== old.starts_at && isPast(data.starts_at)) {
      throw new AppError(400, 'Choose a start time in the future.')
    }
    const teams = await countTeams(run, id)
    if (data.max_teams < teams) throw new AppError(400, `${teams} teams are already in, so the limit cannot be lower than ${teams}.`)
    await run('UPDATE tournaments SET ? WHERE id = ?', [data, id])
  })
  return getTournament(id)
}

export async function deleteTournament(id) {
  await transaction(async (run) => {
    await lockTournament(run, id)
    const teams = await run('SELECT id FROM tournament_teams WHERE tournament_id = ? LIMIT 1', [id])
    if (teams.length > 0) {
      throw new AppError(409, 'Teams have registered for this tournament, so it cannot be deleted. Edit it and set the status to cancelled instead.')
    }
    await run('DELETE FROM tournaments WHERE id = ?', [id])
  })
}

// FR-28, FR-29: the player who registers the team is its captain
export async function registerTeam(tournamentId, captainId, teamName) {
  try {
    const teamId = await transaction(async (run) => {
      const tournament = await lockTournament(run, tournamentId)
      if (tournament.status !== 'open') throw new AppError(400, `This tournament is ${tournament.status}, so teams cannot register.`)
      if (isPast(tournament.starts_at)) throw new AppError(400, 'This tournament has already started, so teams cannot register.')

      const [mine] = await run('SELECT team_name FROM tournament_teams WHERE tournament_id = ? AND captain_id = ?', [tournamentId, captainId])
      if (mine) throw new AppError(409, `You already registered ${mine.team_name}. Each captain can register one team.`)

      if ((await countTeams(run, tournamentId)) >= tournament.max_teams) {
        throw new AppError(409, 'All places are taken. Look for another tournament.')
      }
      const result = await run('INSERT INTO tournament_teams (tournament_id, captain_id, team_name) VALUES (?, ?, ?)',
        [tournamentId, captainId, teamName])
      return result.insertId
    })
    return getTeam(teamId)
  } catch (error) {
    // The unique rule in MySQL refused the line: another team here has this name
    if (error.code === 'ER_DUP_ENTRY') throw new AppError(409, 'Another team has this name. Choose a different one.')
    throw error
  }
}

// FR-28: the manager approves or rejects a team, and marks the entry fee as paid at the desk
export async function changeTeam(teamId, { status, fee_paid }) {
  const { tournament_id } = await getTeam(teamId)
  await transaction(async (run) => {
    const tournament = await lockTournament(run, tournament_id)
    const [team] = await run('SELECT status FROM tournament_teams WHERE id = ?', [teamId])

    // A rejected team gave its place away. It can only come back while there is room.
    const comesBack = team.status === 'rejected' && status !== 'rejected'
    if (comesBack && (await countTeams(run, tournament_id)) >= tournament.max_teams) {
      throw new AppError(409, 'All places are taken now, so this team cannot come back.')
    }
    await run('UPDATE tournament_teams SET status = ?, fee_paid = ? WHERE id = ?', [status, fee_paid, teamId])
  })
  return getTeam(teamId)
}
