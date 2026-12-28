// Paying for a booking. The rules are in services/payments.js.
import { Router } from 'express'
import { AppError } from '../errors.js'
import { requireLogin } from '../middleware/auth.js'
import { checkBody, idField, z } from '../middleware/validate.js'
import { confirmPayment, failPayment, findPayment, startPayment } from '../services/payments.js'
import { gatewayIsOn, isPaymentReal } from '../services/sslcommerz.js'
import { discountFields } from './bookings.js'

const router = Router()

// FR-15: the player pressed "Pay" at checkout
router.post('/start', requireLogin, checkBody(z.object({ booking_id: idField, ...discountFields })), async (req, res) => {
  const { booking_id, coupon, use_points } = req.body
  res.json({ url: await startPayment(booking_id, req.user, coupon, use_points) })
})

// ---------- Demo payment page (no real money) ----------

// Finds the payment for the demo page, or stops with an error
async function demoPayment(req) {
  // With real gateway keys, nobody may confirm a booking by pressing a demo button
  if (gatewayIsOn()) throw new AppError(404, 'The demo payment is turned off.')
  const payment = await findPayment(req.params.ref)
  if (payment.user_id !== req.user.id) throw new AppError(403, 'This payment belongs to someone else.')
  return payment
}

router.get('/demo/:ref', requireLogin, async (req, res) => {
  const payment = await demoPayment(req)
  if (payment.status === 'success') throw new AppError(409, 'This payment is already done.')
  if (payment.status === 'failed') throw new AppError(409, 'This payment page is no longer valid. Start again from your booking.')
  res.json({ amount: payment.amount, booking_code: payment.booking_code })
})

const demoResult = z.object({ result: z.enum(['success', 'failed'], 'Choose if the payment works or fails.') })

router.post('/demo/:ref', requireLogin, checkBody(demoResult), async (req, res) => {
  const payment = await demoPayment(req)
  if (payment.status === 'failed') throw new AppError(409, 'This payment page is no longer valid. Start again from your booking.')

  if (req.body.result === 'success') await confirmPayment(req.params.ref)
  else await failPayment(req.params.ref)
  res.json({ booking_id: payment.booking_id })
})

// ---------- SSLCommerz sends the player's browser back here ----------

router.post('/sslcommerz/:result', async (req, res) => {
  if (!gatewayIsOn()) throw new AppError(404, 'This address does not exist.')

  const { tran_id, val_id } = req.body ?? {}
  if (typeof tran_id !== 'string') throw new AppError(400, 'The payment number is missing.')
  const payment = await findPayment(tran_id)
  const checkout = `${process.env.SITE_URL}/checkout/${payment.booking_id}`

  if (req.params.result !== 'success') {
    await failPayment(tran_id)
    return res.redirect(303, `${checkout}?payment=failed`) // 303 = open the next page with GET
  }

  // "success" in the address proves nothing. Only the answer from SSLCommerz itself counts.
  let isReal = false
  try {
    isReal = typeof val_id === 'string' && (await isPaymentReal(val_id, tran_id, payment.amount))
  } catch (error) {
    console.error('SSLCommerz could not be asked about a payment:', error.message)
  }
  if (!isReal) return res.redirect(303, `${checkout}?payment=unchecked`)

  await confirmPayment(tran_id)
  res.redirect(303, `${process.env.SITE_URL}/bookings/${payment.booking_id}`)
})

export default router
