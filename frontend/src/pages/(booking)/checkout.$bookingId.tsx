// Checkout: a countdown, promo code, points and the pay button (FR-12, FR-15, FR-17, FR-18).
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import { Button, buttonStyle } from '../../components/shared/Button'
import { Field, inputStyle } from '../../components/shared/Field'
import { HoldTimer } from '../../components/booking/HoldTimer'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { ErrorNote, Loading } from '../../components/shared/Notice'
import { api, errorText } from '../../services/api'
import { niceDate, slotTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { Booking, Quote } from '../../types'

export const Route = createFileRoute('/(booking)/checkout/$bookingId')({
  // The payment page sends the player back here with ?payment=failed when it did not work
  validateSearch: (search: Record<string, unknown>): { payment?: 'failed' | 'unchecked' } =>
    search.payment === 'failed' || search.payment === 'unchecked' ? { payment: search.payment } : {},
  component: () => (
    <NeedLogin roles={['player']}>
      <Page />
    </NeedLogin>
  ),
})

function Page() {
  const { bookingId } = Route.useParams()
  const { payment } = Route.useSearch()
  const { data: booking, error, loading, reload } = useData<Booking>(`/bookings/${bookingId}`)

  if (error) return <div className="page-x py-10"><ErrorNote text={error} onRetry={reload} /></div>
  if (!booking || loading) return <div className="page-x py-10"><Loading /></div>
  if (booking.status === 'cancelled') return <TimeOver booking={booking} />

  if (booking.status !== 'pending') {
    return (
      <div className="page-x py-10">
        <h1>This booking is already paid</h1>
        <p className="mt-3 mb-6">Your seats {booking.seat_labels} are yours.</p>
        <Link to="/bookings/$bookingId" params={{ bookingId }} className={buttonStyle()}>Open the booking</Link>
      </div>
    )
  }
  return <Checkout booking={booking} payment={payment} />
}

// FR-12: the 10 minutes are over
function TimeOver({ booking }: { booking: Booking }) {
  return (
    <div className="page-x py-10">
      <h1>Your time to pay is over</h1>
      <p className="mt-3 mb-6">Your seats {booking.seat_labels} are free again and nothing was booked. Pick them once more if you still want to play.</p>
      <Link to="/book" search={{ date: booking.play_date }} className={buttonStyle()}>Pick seats again</Link>
    </div>
  )
}

function Checkout({ booking, payment }: { booking: Booking; payment?: 'failed' | 'unchecked' }) {
  const router = useRouter()
  const { user, refreshUser } = useUser()

  const [timeOver, setTimeOver] = useState(false)
  const [codeText, setCodeText] = useState(booking.coupon_code ?? '') // what is typed in the field
  const [coupon, setCoupon] = useState('') // the code that the server accepted
  const [usePoints, setUsePoints] = useState(false)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [couponError, setCouponError] = useState('')
  const [payError, setPayError] = useState('')
  const [busy, setBusy] = useState(false)

  // Asks the server for the price. The page never decides the price by itself.
  const askPrice = useCallback(async (newCoupon: string, newUsePoints: boolean) => {
    setBusy(true)
    setCouponError('')
    try {
      const answer = await api.post<Quote>(`/bookings/${booking.id}/quote`, { coupon: newCoupon, use_points: newUsePoints })
      setQuote(answer)
      setCoupon(newCoupon)
      setUsePoints(newUsePoints)
      return true
    } catch (problem) {
      setCouponError(errorText(problem)) // the old price stays on the page
      return false
    } finally {
      setBusy(false)
    }
  }, [booking.id])

  // When the page opens: use the code and points of an earlier try, if there was one.
  // If that code no longer works, ask again without it, so the player can still pay.
  useEffect(() => {
    const usedPoints = booking.points_used > 0
    askPrice(booking.coupon_code ?? '', usedPoints).then((worked) => {
      if (!worked) askPrice('', usedPoints)
    })
  }, [askPrice, booking.coupon_code, booking.points_used])

  const onTimeOver = useCallback(() => setTimeOver(true), [])

  // Points taken by an earlier try come back when the player starts again
  const points = (user?.points ?? 0) + booking.points_used
  const typedCode = codeText.trim().toUpperCase()

  async function pay() {
    if (typedCode !== coupon) return setCouponError('Press "Use code" first, or empty this field.')
    setBusy(true)
    setPayError('')
    try {
      const { url } = await api.post<{ url: string }>('/payments/start', { booking_id: booking.id, coupon, use_points: usePoints })
      await refreshUser() // the points may have changed
      window.dispatchEvent(new Event('bookings-changed'))
      if (url.startsWith('/')) router.history.push(url) // a page of our own site
      else window.location.assign(url) // the page of SSLCommerz
    } catch (problem) {
      setPayError(errorText(problem))
      setBusy(false)
    }
  }

  if (timeOver) return <TimeOver booking={booking} />

  const total = quote?.total ?? booking.seat_price

  return (
    <div className="page-x py-10">
      <h1>Pay for your booking</h1>
      <p className="mt-3">
        We hold your seats for <HoldTimer until={booking.hold_until!} onEnd={onTimeOver} /> more minutes.
      </p>

      {payment === 'failed' && (
        <p role="alert" className="mt-6 max-w-[70ch] rounded-panel border-2 border-danger p-4 font-semibold text-danger">
          The payment did not go through, so you paid nothing. Your seats are still held. Try again before the time is over.
        </p>
      )}
      {payment === 'unchecked' && (
        <p role="alert" className="mt-6 max-w-[70ch] rounded-panel border-2 border-danger p-4 font-semibold text-danger">
          We could not check your payment. If money left your account, do not pay again. Show the code {booking.code} at the front desk.
        </p>
      )}

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <h2>Your seats</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
            <dt className="text-dusk">Date</dt>
            <dd className="font-semibold">{niceDate(booking.play_date)}</dd>
            <dt className="text-dusk">Time</dt>
            <dd className="font-semibold">{slotTime(booking)}</dd>
            <dt className="text-dusk">Zone</dt>
            <dd className="font-semibold">{booking.zone_name}</dd>
            <dt className="text-dusk">Seats</dt>
            <dd className="font-semibold">{booking.seat_labels}</dd>
            <dt className="text-dusk">Code</dt>
            <dd className="font-semibold">{booking.code}</dd>
          </dl>

          {/* FR-17. It is a form, so the Enter key works too. */}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              askPrice(typedCode, usePoints)
            }}
            className="mt-8 max-w-md"
          >
            <Field label="Promo code" error={couponError} hint={coupon ? `${coupon} is used.` : 'Leave it empty if you have none.'}>
              <input value={codeText} onChange={(event) => { setCodeText(event.target.value); setCouponError('') }} maxLength={20} autoComplete="off" className={`${inputStyle} uppercase`} />
            </Field>
            <Button type="submit" look="plain" disabled={busy || typedCode === coupon} className="mt-3">
              {typedCode === '' && coupon ? 'Remove code' : 'Use code'}
            </Button>
          </form>

          {/* FR-18 */}
          <label className="mt-6 flex min-h-11 items-start gap-3">
            <input type="checkbox" checked={usePoints} disabled={points < 100} onChange={(event) => { if (!busy) askPrice(coupon, event.target.checked) }} className="mt-1 size-6 shrink-0 accent-ink" />
            <span>
              <span className="font-bold">Use my points</span>
              <span className="block text-base text-dusk">
                You have {points}. {points < 100 ? 'You need at least 100.' : 'Every 100 points take ৳50 off.'}
              </span>
            </span>
          </label>
        </div>

        <div className="self-start rounded-panel bg-haze p-6">
          <h2>Price</h2>
          <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2">
            <dt>Seats</dt>
            <dd className="text-right font-semibold">{taka(booking.seat_price)}</dd>
            {quote && quote.coupon_off > 0 && (
              <>
                <dt>Promo code {coupon}</dt>
                <dd className="text-right font-semibold">−{taka(quote.coupon_off)}</dd>
              </>
            )}
            {quote && quote.points_off > 0 && (
              <>
                <dt>{quote.points_used} points</dt>
                <dd className="text-right font-semibold">−{taka(quote.points_off)}</dd>
              </>
            )}
            <dt className="border-t-2 border-haze-dark pt-3 text-xl font-bold">To pay</dt>
            <dd className="border-t-2 border-haze-dark pt-3 text-right text-2xl font-extrabold">{taka(total)}</dd>
          </dl>

          {payError && <p role="alert" className="mt-4 font-semibold text-danger">{payError}</p>}
          <Button onClick={pay} disabled={busy || !quote} className="mt-6 w-full">
            {busy ? 'One moment…' : total === 0 ? 'Confirm booking, ৳0' : `Pay ${taka(total)}`}
          </Button>
          <p className="mt-3 text-base text-dusk">If you cancel before the start time, 60% comes back. If the café cancels, you get everything back.</p>
        </div>
      </div>
    </div>
  )
}
