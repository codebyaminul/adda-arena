// FR-15: our own practice payment page. It is used when there are no SSLCommerz keys.
// It never asks for a card number, because no real money moves.
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '../../components/shared/Button'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { ErrorNote, Loading } from '../../components/shared/Notice'
import { api, errorText } from '../../services/api'
import { taka } from '../../services/format'
import { useData } from '../../services/useData'

export const Route = createFileRoute('/(booking)/pay/$paymentRef')({
  component: () => (
    <NeedLogin roles={['player']}>
      <Page />
    </NeedLogin>
  ),
})

function Page() {
  const { paymentRef } = Route.useParams()
  const navigate = useNavigate()
  const { data: payment, error } = useData<{ amount: number; booking_code: string }>(`/payments/demo/${paymentRef}`)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  async function finish(result: 'success' | 'failed') {
    setSending(true)
    setSendError('')
    try {
      const answer = await api.post<{ booking_id: number }>(`/payments/demo/${paymentRef}`, { result })
      window.dispatchEvent(new Event('bookings-changed')) // the reminder under the menu looks again
      const params = { bookingId: String(answer.booking_id) }
      // replace: the Back button should not return to a finished payment
      if (result === 'success') navigate({ to: '/bookings/$bookingId', params, replace: true })
      else navigate({ to: '/checkout/$bookingId', params, search: { payment: 'failed' }, replace: true })
    } catch (problem) {
      setSendError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <div className="page-x py-10">
      <div className="max-w-xl">
        <h1>Demo payment, no real money</h1>
        <p className="mt-3">This page stands in for the bank. It never asks for a card number. Choose what the bank should answer.</p>

        {error && (
          <div className="mt-8">
            <ErrorNote text={error} />
            <Link to="/bookings" className="mt-4 flex min-h-11 items-center font-bold underline underline-offset-4">Go to my bookings</Link>
          </div>
        )}
        {!error && !payment && <Loading />}

        {payment && (
          <div className="mt-8 rounded-panel bg-haze p-6">
            <p>Booking {payment.booking_code}</p>
            <p className="text-[44px] leading-tight font-extrabold">{taka(payment.amount)}</p>
            {sendError && <p role="alert" className="mt-3 font-semibold text-danger">{sendError}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => finish('success')} disabled={sending}>{sending ? 'One moment…' : `Pay ${taka(payment.amount)}`}</Button>
              <Button look="danger" onClick={() => finish('failed')} disabled={sending}>Fail the payment</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
