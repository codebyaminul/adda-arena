// The squad rules: find or open a squad, leave it, close it (FR-24, FR-25, FR-26).
import { query, transaction } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { addDays, hasStarted, today } from '../shared/dates.js'

export const FIND_AHEAD_DAYS = 7

// ---------- READ ----------

// Squads with their game, time and players. "where" is SQL written by us, never by the user.
// Example: findSquads('s.id = ?', [5])
export async function findSquads(where, values = []) {
  const squads = await query(
    `SELECT s.id, s.game_id, g.name AS game_name, g.team_size, s.slot_id, s.play_date,
       sl.start_time, sl.end_time, s.status
     FROM squads s
     JOIN games g ON g.id = s.game_id
     JOIN slots sl ON sl.id = s.slot_id
     WHERE ${where} ORDER BY s.play_date DESC, sl.start_time DESC, s.id DESC`, values)
  if (squads.length === 0) return []

  // One more question gets the players of all these squads. Only id and name, no email or phone.
  const members = await query(
    `SELECT sm.squad_id, u.id, u.name FROM squad_members sm JOIN users u ON u.id = sm.user_id
     WHERE sm.squad_id IN (?) ORDER BY sm.joined_at, u.id`, [squads.map((s) => s.id)])

  return squads.map((squad) => ({
    ...squad,
    members: members.filter((m) => m.squad_id === squad.id).map((m) => ({ id: m.id, name: m.name })),
  }))
}

export async function getSquad(id) {
  const [squad] = await findSquads('s.id = ?', [id])
  if (!squad) throw new AppError(404, 'This squad was not found.')
  return squad
}

// ---------- WRITE ----------

// Locks one time slot until the transaction ends. Everybody else who wants to join, leave or
// close a squad in this slot waits here for a moment, so two players can never take the last
// chair together. It must be the first command, so that everything after it reads fresh data.
async function lockSlot(run, slotId) {
  const [slot] = await run('SELECT * FROM slots WHERE id = ? FOR UPDATE', [slotId])
  if (!slot) throw new AppError(404, 'This time does not exist.')
  return slot
}

const countMembers = async (run, squadId) =>
  (await run('SELECT COUNT(*) AS total FROM squad_members WHERE squad_id = ?', [squadId]))[0].total

// FR-24: put the player in a random squad with the same game, day and slot, or open a new one.
export async function joinRandomSquad({ userId, gameId, date, slotId }) {
  // addDays(date, 0) turns a day that does not exist, like 31 February, into another day
  if (addDays(date, 0) !== date) throw new AppError(400, 'Choose a date.')
  if (date < today() || date > addDays(today(), FIND_AHEAD_DAYS)) {
    throw new AppError(400, `You can find a squad from today up to ${FIND_AHEAD_DAYS} days ahead.`)
  }

  const squadId = await transaction(async (run) => {
    const slot = await lockSlot(run, slotId)
    if (hasStarted(date, slot.start_time)) throw new AppError(400, 'This time has already started. Pick a later one.')

    const [game] = await run('SELECT id, team_size FROM games WHERE id = ? AND is_active = 1', [gameId])
    if (!game) throw new AppError(404, 'We do not have this game now. Pick another one.')

    // Nobody can play in two squads at the same time
    const [mine] = await run(
      `SELECT s.id, s.game_id, g.name AS game_name
       FROM squads s JOIN squad_members sm ON sm.squad_id = s.id JOIN games g ON g.id = s.game_id
       WHERE sm.user_id = ? AND s.play_date = ? AND s.slot_id = ? AND s.status <> 'closed'`, [userId, date, slotId])
    if (mine && mine.game_id === gameId) return mine.id // same wish again: show the same squad
    if (mine) {
      throw new AppError(409, `You already have a ${mine.game_name} squad at this time. Leave it first, or pick another time.`)
    }

    // ORDER BY RAND() mixes the list, LIMIT 1 takes the first: that is the random part
    const [open] = await run(
      `SELECT s.id FROM squads s
       WHERE s.game_id = ? AND s.play_date = ? AND s.slot_id = ? AND s.status = 'open'
         AND (SELECT COUNT(*) FROM squad_members sm WHERE sm.squad_id = s.id) < ?
       ORDER BY RAND() LIMIT 1`, [gameId, date, slotId, game.team_size])

    // Nobody is waiting: open a new squad
    const id = open?.id
      ?? (await run('INSERT INTO squads (game_id, slot_id, play_date) VALUES (?, ?, ?)', [gameId, slotId, date])).insertId

    await run('INSERT INTO squad_members (squad_id, user_id) VALUES (?, ?)', [id, userId])
    if ((await countMembers(run, id)) >= game.team_size) {
      await run("UPDATE squads SET status = 'full' WHERE id = ?", [id])
    }
    return id
  })
  return getSquad(squadId)
}

// FR-25: a full squad opens again when someone leaves. An empty squad is closed.
export async function leaveSquad(squadId, userId) {
  const squad = await getSquad(squadId)
  await transaction(async (run) => {
    await lockSlot(run, squad.slot_id)
    const result = await run('DELETE FROM squad_members WHERE squad_id = ? AND user_id = ?', [squadId, userId])
    if (result.affectedRows === 0) throw new AppError(403, 'You are not in this squad.')

    const left = await countMembers(run, squadId)
    // A squad that the café closed stays closed
    await run("UPDATE squads SET status = ? WHERE id = ? AND status <> 'closed'", [left === 0 ? 'closed' : 'open', squadId])
  })
}

// FR-26
export async function closeSquad(squadId) {
  const squad = await getSquad(squadId)
  await transaction(async (run) => {
    await lockSlot(run, squad.slot_id)
    await run("UPDATE squads SET status = 'closed' WHERE id = ?", [squadId])
  })
  return getSquad(squadId)
}
