// FR-15: everything we say to SSLCommerz is in this file. It uses their SANDBOX, so no real money moves.
// It is only used when the two SSLCOMMERZ_ values are filled in backend/.env.
//
// How it works:
//   1. createSession tells them the amount. They answer with the address of their payment page.
//   2. The player pays there. Their page sends the browser back to /api/payments/sslcommerz/success.
//   3. Anyone could open that address by hand, so isPaymentReal asks SSLCommerz directly if it is true.
//
// Their refund API is not used: it needs their own bank number for each payment, which we do not store.
// So a refund is saved in our transactions table, and the owner sends the money from the SSLCommerz panel.

const SANDBOX = 'https://sandbox.sslcommerz.com'

// Read when needed, not once at the start, so the keys never leave this file
const storeId = () => process.env.SSLCOMMERZ_STORE_ID
const storePassword = () => process.env.SSLCOMMERZ_STORE_PASSWORD

export const gatewayIsOn = () => Boolean(storeId() && storePassword())

// Returns the address of their payment page
export async function createSession(ref, amount, user) {
  const callback = `${process.env.SITE_URL}/api/payments/sslcommerz`

  // They want a form, not JSON
  const form = new URLSearchParams({
    store_id: storeId(),
    store_passwd: storePassword(),
    total_amount: String(amount),
    currency: 'BDT',
    tran_id: ref, // our own name for this payment. They send it back to us later.
    success_url: `${callback}/success`,
    fail_url: `${callback}/fail`,
    cancel_url: `${callback}/cancel`,

    product_name: 'Gaming seat',
    product_category: 'Gaming cafe',
    product_profile: 'non-physical-goods',
    shipping_method: 'NO',
    num_of_item: '1',

    // They do not accept an empty address, so we send the city of the café
    cus_name: user.name,
    cus_email: user.email,
    cus_phone: user.phone,
    cus_add1: 'Dhaka',
    cus_city: 'Dhaka',
    cus_postcode: '1209',
    cus_country: 'Bangladesh',
  })

  const response = await fetch(`${SANDBOX}/gwprocess/v4/api.php`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(15000), // stop waiting after 15 seconds
  })
  const answer = await response.json()
  if (!answer.GatewayPageURL) throw new Error(answer.failedreason || 'no page address in the answer')
  return answer.GatewayPageURL
}

// Asks SSLCommerz: was this payment really made, for this booking and for this amount?
// valId is the number their page sent with the browser.
export async function isPaymentReal(valId, ref, amount) {
  const question = new URLSearchParams({
    val_id: valId, store_id: storeId(), store_passwd: storePassword(), v: '1', format: 'json',
  })
  const response = await fetch(`${SANDBOX}/validator/api/validationserverAPI.php?${question}`, {
    signal: AbortSignal.timeout(15000),
  })
  const answer = await response.json()

  // VALIDATED means we asked about this payment before. Both words mean it is paid.
  const isPaid = answer.status === 'VALID' || answer.status === 'VALIDATED'
  // Without these checks someone could pay 10 taka once and use that receipt for an expensive booking
  const isOurs = answer.tran_id === ref
  const isFullAmount = Number(answer.amount) === amount && answer.currency_type === 'BDT'
  return isPaid && isOurs && isFullAmount
}
