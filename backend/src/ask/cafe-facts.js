// FR-36: reads what Ask Adda may talk about. Both helpers (AI and simple) use these same facts,
// so nobody has to guess a price. There is nothing about users or bookings in here.
import { query } from '../shared/db.js'
import { BOOK_AHEAD_DAYS, CAFE_REFUND, getFreeSlots, HOLD_MINUTES, PLAYER_REFUND } from '../booking/bookings.rules.js'
import { addDays, today } from '../shared/dates.js'

export async function getCafeFacts() {
  const tomorrow = addDays(today(), 1)
  return {
    zones: await query('SELECT id, name, price_day, price_night, weekend_extra FROM zones ORDER BY id'),
    games: await query(
      `SELECT g.name, g.genre, g.team_size, g.zone_id, z.name AS zone_name
       FROM games g JOIN zones z ON z.id = g.zone_id WHERE g.is_active = 1 ORDER BY g.id`),
    tournaments: await query(
      `SELECT t.title, g.name AS game_name, t.starts_at, t.entry_fee, t.prize
       FROM tournaments t JOIN games g ON g.id = t.game_id
       WHERE t.status = 'open' AND t.starts_at > NOW() ORDER BY t.starts_at`),
    // A slot that has started cannot be booked, so we leave it out
    today: { date: today(), slots: (await getFreeSlots(today())).filter((slot) => !slot.has_started) },
    tomorrow: { date: tomorrow, slots: await getFreeSlots(tomorrow) },
  }
}

// ---------- RULES IN WORDS ----------
// The numbers come from the booking rules, so the text changes when a rule changes.

export const refundRule =
  `If you cancel before your slot starts, you get ${PLAYER_REFUND}% of what you paid back. ` +
  `After the start there is no refund. If the café cancels, you get ${CAFE_REFUND}% back.`
export const pointsRule =
  'You get 1 point for every ৳10 you pay, added when you check in at the café. 100 points give ৳50 off a booking.'
export const holdRule =
  `Your seats are held for ${HOLD_MINUTES} minutes while you pay. You can book up to ${BOOK_AHEAD_DAYS} days ahead.`
export const squadRule =
  'Open Squads, pick a game, day and time, and you join a random squad that wants the same. If nobody is waiting, ' +
  'a new squad opens and others join you. You can chat there. A squad does not book a seat, so each player books their own.'

// ---------- FACTS AS TEXT ----------

// "18:00:00" becomes "6 PM"
function niceTime(time) {
  const hour = Number(time.slice(0, 2))
  return `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? 'AM' : 'PM'}`
}

export const slotName = (slot) => `${niceTime(slot.start_time)} to ${niceTime(slot.end_time)}`

// The café opens when the first slot starts and closes when the last one ends
export function openingHours(facts) {
  const slots = facts.tomorrow.slots // tomorrow always has every slot
  return `Open every day, ${niceTime(slots[0].start_time)} to ${niceTime(slots.at(-1).end_time)}. Each slot is two hours.`
}

export const priceLines = (facts) => facts.zones.map((zone) =>
  `${zone.name}: ৳${zone.price_day} before 6 PM, ৳${zone.price_night} from 6 PM. Friday and Saturday ৳${zone.weekend_extra} more.`)

export const freeLines = (day) => day.slots.map((slot) =>
  `${slotName(slot)}: ${slot.zones.map((zone) => `${zone.zone_name} ${zone.free} free`).join(', ')}`)

export const gameLine = (game) => `${game.name} (${game.genre}, ${game.team_size} players, ${game.zone_name})`

export const tournamentLine = (t) =>
  `${t.title}, ${t.game_name}, starts ${t.starts_at.slice(0, 10)} at ${niceTime(t.starts_at.slice(11))}, entry fee ৳${t.entry_fee}. ${t.prize}.`
