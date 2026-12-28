// Makes the database again from zero and fills it with sample data.
// WARNING: everything saved before is deleted.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import mysql from 'mysql2/promise'
import { addDays, today } from '../src/shared/dates.js'
import { priceFor } from '../src/booking/prices.rules.js'

const folder = path.resolve(import.meta.dirname, '../../database')
const name = process.env.DB_NAME

const db = await mysql.createConnection({
  host: process.env.DB_HOST, port: process.env.DB_PORT, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  multipleStatements: true, dateStrings: true, charset: 'utf8mb4',
})
await db.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4`)
await db.query(`USE \`${name}\``)
await db.query(readFileSync(path.join(folder, 'schema.sql'), 'utf8'))
await db.query(readFileSync(path.join(folder, 'sample-data.sql'), 'utf8'))

const [zones] = await db.query('SELECT * FROM zones')
const [seats] = await db.query('SELECT * FROM seats')
const [slots] = await db.query('SELECT * FROM slots')

// A simple "random" number that is the same every time, so the sample data is always alike
let step = 7
function pick(max) {
  step = (step * 16807) % 2147483647
  return step % max
}

const taken = new Set() // seats already used, saved as "date slot seat"
let made = 0

// userId null means a walk-in customer. Returns the new booking id, or null if the seat is taken.
async function addBooking(dayOffset, slot, seat, userId) {
  const date = addDays(today(), dayOffset)
  const key = `${date} ${slot.id} ${seat.id}`
  if (taken.has(key)) return null
  taken.add(key)
  made++

  const finished = dayOffset < 0
  const walkIn = userId === null
  const price = priceFor(zones.find((z) => z.id === seat.zone_id), slot, date)

  const [booking] = await db.query(
    `INSERT INTO bookings (code, user_id, slot_id, play_date, type, status, customer_name, total, checked_in_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['ADDA-S' + String(made).padStart(4, '0'), userId, slot.id, date, walkIn ? 'walk_in' : 'online',
      finished ? 'completed' : 'confirmed', walkIn ? 'Walk-in guest' : null, price, finished ? `${date} ${slot.start_time}` : null])
  await db.query('INSERT INTO booking_seats (booking_id, seat_id, play_date, slot_id, price) VALUES (?, ?, ?, ?, ?)',
    [booking.insertId, seat.id, date, slot.id, price])
  await db.query(
    `INSERT INTO transactions (booking_id, type, amount, method, gateway_ref, status, created_at)
     VALUES (?, 'payment', ?, ?, ?, 'success', ?)`,
    [booking.insertId, price, walkIn ? 'cash' : 'online', walkIn ? null : 'SAMPLE-' + made,
      finished ? `${date} 09:30:00` : `${addDays(today(), -1 - (made % 7))} 20:30:00`])
  return booking.insertId
}

// The demo player (id 3): finished bookings to review, and coming ones to cancel
const seat = (label) => seats.find((s) => s.label === label)
await addBooking(-6, slots[4], seat('PC-20'), 3)
await addBooking(-3, slots[3], seat('PS5-06'), 3)
await addBooking(1, slots[4], seat('PC-20'), 3)
await addBooking(3, slots[2], seat('Room B'), 3)

// 30 finished days, then today and 7 days ahead. Evenings are busier.
const busy = [2, 2, 3, 6, 10, 7]
const finishedOnline = []
for (let day = -30; day <= 7; day++) {
  for (const slot of slots) {
    const count = day < 0 ? Math.ceil(busy[slot.id - 1] / 2) : Math.max(1, busy[slot.id - 1] - day)
    for (let i = 0; i < count; i++) {
      const chosen = seats[pick(seats.length)]
      const userId = pick(4) === 0 ? null : 4 + pick(5) // players 4 to 8, or a walk-in
      const id = await addBooking(day, slot, chosen, userId)
      if (id && userId && day < 0) finishedOnline.push({ id, zone_id: chosen.zone_id })
    }
  }
}

// A few reviews. The game must be one that is played in the booked zone.
const comments = [
  [5, 'Smooth PCs and no lag at all. My seat was ready when I walked in.'],
  [4, 'Good headsets. The evening slot fills up fast, so book early.'],
  [5, 'Found two random players here and we still play together.'],
  [3, 'Fun, but the room was a bit warm.'],
  [4, 'Clean controllers and a big screen.'],
  [5, 'Best place for a match after class.'],
]
const [games] = await db.query('SELECT id, zone_id FROM games')
for (let i = 0; i < 18; i++) {
  const booking = finishedOnline[i * 7]
  const choices = games.filter((g) => g.zone_id === booking.zone_id)
  if (choices.length === 0) continue // the squad room has no games of its own
  const [stars, comment] = comments[i % comments.length]
  await db.query('INSERT INTO reviews (booking_id, game_id, stars, comment) VALUES (?, ?, ?, ?)',
    [booking.id, choices[i % choices.length].id, stars, comment])
}

console.log(`Done. ${made} sample bookings in the database "${name}".`)
console.log('Log in with player@adda.test, manager@adda.test or admin@adda.test. Password: demo1234')
await db.end()
