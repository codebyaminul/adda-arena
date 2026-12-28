// FR-32: the income of the café. Only the admin can see it.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { readQuery } from '../shared/check-address.js'
import { dateField, z } from '../shared/check-form.js'
import { addDays } from '../shared/dates.js'

const MAX_DAYS = 366

const router = Router()
router.use(requireLogin, requireRole('admin'))

const rangeShape = z.object({ from: dateField, to: dateField })
const groupShape = z.object({ group: z.enum(['day', 'week', 'month'], 'Group by day, week or month.') })

// Reads ?from= and ?to= and checks that they make sense together
function readRange(req) {
  const { from, to } = readQuery(rangeShape, req)
  if (from > to) throw new AppError(400, 'The first day must be before the last day.')
  if (to > addDays(from, MAX_DAYS - 1)) throw new AppError(400, `Choose ${MAX_DAYS} days or fewer.`)
  return { from, to }
}

// The Monday of the week that this day is in
function mondayOf(date) {
  const weekday = new Date(date + 'T00:00:00').getDay() // Sunday is 0, Monday is 1
  const daysSinceMonday = (weekday + 6) % 7             // Monday gives 0, Sunday gives 6
  return addDays(date, -daysSinceMonday)
}

// Which line of the report a day belongs to
function periodOf(date, group) {
  if (group === 'week') return mondayOf(date)
  if (group === 'month') return date.slice(0, 7) // "2027-01-08" becomes "2027-01"
  return date
}

router.get('/income', async (req, res) => {
  const { from, to } = readRange(req)
  const { group } = readQuery(groupShape, req)

  // Step 1: MySQL adds up the money of each day. Only status "success" is real money.
  // A refund counts on the day it was given back, not on the day of the payment.
  const days = await query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day,
       SUM(type = 'payment') AS bookings,
       SUM(IF(type = 'payment', amount, 0)) AS payments,
       SUM(IF(type = 'refund', amount, 0)) AS refunds
     FROM transactions
     WHERE status = 'success' AND created_at >= ? AND created_at < ?
     GROUP BY day`, [from, addDays(to, 1)]) // "before the next day" includes the whole last day

  // Step 2: walk through every day of the range, also days without money.
  // An empty day becomes 0, so the chart does not hide it.
  const rows = []
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const period = periodOf(day, group)
    let row = rows.at(-1)
    if (!row || row.period !== period) { // a new day, week or month starts here
      row = { period, bookings: 0, payments: 0, refunds: 0, income: 0 }
      rows.push(row)
    }
    const money = days.find((d) => d.day === day)
    if (money) {
      row.bookings += money.bookings
      row.payments += money.payments
      row.refunds += money.refunds
      row.income = row.payments - row.refunds
    }
  }
  res.json(rows)
})

// FR-16: every payment and refund of the range, newest first. Failed ones are in the list too.
router.get('/transactions', async (req, res) => {
  const { from, to } = readRange(req)
  res.json(await query(
    `SELECT t.id, t.booking_id, b.code AS booking_code, COALESCE(u.name, b.customer_name) AS customer,
       t.type, t.amount, t.method, t.gateway_ref, t.status, t.created_at
     FROM transactions t
     JOIN bookings b ON b.id = t.booking_id
     LEFT JOIN users u ON u.id = b.user_id
     WHERE t.created_at >= ? AND t.created_at < ?
     ORDER BY t.created_at DESC, t.id DESC`, [from, addDays(to, 1)]))
})

export default router
