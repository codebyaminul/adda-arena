// FR-31: the admin adds, sees, edits and deletes coupons (CRUD).
// Players use a coupon at checkout. That part is in booking/bookings.routes.js and booking/payments.rules.js.
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { readId } from '../shared/check-address.js'
import { checkBody, dateField, z } from '../shared/check-form.js'
import { today } from '../shared/dates.js'

const NOT_FOUND = 'This coupon was not found.'

const router = Router()
router.use(requireLogin, requireRole('admin'))

const couponForm = z.object({
  code: z.string('Type a code.').trim().toUpperCase()
    .regex(/^[A-Z0-9]{3,20}$/, 'The code needs 3 to 20 letters or digits, without spaces.'),
  percent_off: z.number('Type a discount from 1 to 90.')
    .int('Use a whole number for the discount.')
    .min(1, 'The discount must be from 1 to 90 percent.').max(90, 'The discount must be from 1 to 90 percent.'),
  expires_on: dateField,
  is_active: z.boolean('Choose if the coupon is on or off.'),
})

// MySQL gives is_active as 0 or 1. The page expects false or true.
const toCoupon = (row) => ({ ...row, is_active: Boolean(row.is_active) })

async function getCoupon(id) {
  const [row] = await query('SELECT * FROM coupons WHERE id = ?', [id])
  if (!row) throw new AppError(404, NOT_FOUND)
  return toCoupon(row)
}

// The code column is UNIQUE, so MySQL refuses the same code twice. We only make the message friendly.
function explainSaveError(error, code) {
  if (error.code === 'ER_DUP_ENTRY') return new AppError(409, `The code ${code} already exists. Choose another code.`)
  return error
}

router.get('/', async (req, res) => {
  const rows = await query('SELECT * FROM coupons ORDER BY expires_on DESC, code')
  res.json(rows.map(toCoupon))
})

router.post('/', checkBody(couponForm), async (req, res) => {
  const { code, percent_off, expires_on, is_active } = req.body
  if (expires_on < today()) throw new AppError(400, 'The last day must be today or later.')
  try {
    const result = await query('INSERT INTO coupons (code, percent_off, expires_on, is_active) VALUES (?, ?, ?, ?)',
      [code, percent_off, expires_on, is_active])
    res.status(201).json(await getCoupon(result.insertId))
  } catch (error) {
    throw explainSaveError(error, code)
  }
})

// Here an old date is allowed. The admin may want to turn off a coupon that has already ended.
router.put('/:id', checkBody(couponForm), async (req, res) => {
  const id = readId(req.params.id, NOT_FOUND)
  const { code, percent_off, expires_on, is_active } = req.body
  await getCoupon(id) // gives 404 if it does not exist
  try {
    await query('UPDATE coupons SET code = ?, percent_off = ?, expires_on = ?, is_active = ? WHERE id = ?',
      [code, percent_off, expires_on, is_active, id])
    res.json(await getCoupon(id))
  } catch (error) {
    throw explainSaveError(error, code)
  }
})

router.delete('/:id', async (req, res) => {
  const id = readId(req.params.id, NOT_FOUND)
  try {
    const result = await query('DELETE FROM coupons WHERE id = ?', [id])
    if (result.affectedRows === 0) throw new AppError(404, NOT_FOUND)
    res.json({ ok: true })
  } catch (error) {
    // A booking still points to this coupon (foreign key), so MySQL refuses to delete it
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new AppError(409, 'A booking used this coupon, so it cannot be deleted. Turn it off instead.')
    }
    throw error
  }
})

export default router
