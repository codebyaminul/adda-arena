// Zones, prices and opening times. Everyone can read them, only the admin can change a price.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { readId } from '../shared/check-address.js'
import { checkBody, z } from '../shared/check-form.js'

const router = Router()

router.get('/zones', async (req, res) => {
  res.json(await query('SELECT * FROM zones ORDER BY id'))
})

router.get('/slots', async (req, res) => {
  res.json(await query('SELECT * FROM slots ORDER BY start_time'))
})

// Makes one rule for a price in whole taka. name is used in the messages.
const takaField = (name, lowest) =>
  z.number(`Type the ${name}.`)
    .int(`Use whole taka for the ${name}.`)
    .min(lowest, `The ${name} must be ৳${lowest} or more.`)
    .max(20000, `The ${name} must be ৳20,000 or less.`)

const priceForm = z.object({
  price_day: takaField('day price', 1),
  price_night: takaField('evening price', 1),
  weekend_extra: takaField('weekend extra', 0),
})

// FR-33: change the prices of one zone.
// Old bookings keep their price, because booking_seats saves the price of the day it was booked.
router.put('/zones/:id', requireLogin, requireRole('admin'), checkBody(priceForm), async (req, res) => {
  const id = readId(req.params.id, 'This zone was not found.')
  const { price_day, price_night, weekend_extra } = req.body
  await query('UPDATE zones SET price_day = ?, price_night = ?, weekend_extra = ? WHERE id = ?',
    [price_day, price_night, weekend_extra, id])
  const [zone] = await query('SELECT * FROM zones WHERE id = ?', [id])
  if (!zone) throw new AppError(404, 'This zone was not found.')
  res.json(zone)
})

export default router
