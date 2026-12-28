// One booking: seats, QR code, payments and refunds, PDFs, cancel and review.
// The player sees their own bookings. The manager and admin can open every booking.
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '../../components/shared/Badge'
import { Button, buttonStyle } from '../../components/shared/Button'
import { CancelDialog } from '../../components/booking/CancelDialog'
import { MoneyTable } from '../../components/booking/MoneyTable'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { ErrorNote, Loading } from '../../components/shared/Notice'
import { QrCode } from '../../components/booking/QrCode'
import { ReviewForm } from '../../components/games/ReviewForm'
import { useToast } from '../../components/shared/Toast'
import { niceDate, slotTime, taka } from '../../services/format'
import { downloadReceipt, downloadRefundSlip } from '../../services/pdf-receipt'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { Booking, Transaction } from '../../types'

export const Route = createFileRoute('/(booking)/bookings/$bookingId')({
  component: () => (
    <NeedLogin>
      <Page />
    </NeedLogin>
  ),
})

function Page() {
  const { bookingId } = Route.useParams()
  const { user, refreshUser } = useUser()
  const toast = useToast()
  const { data: booking, error, reload } = useData<Booking & { transactions: Transaction[] }>(`/bookings/${bookingId}`)
  const [cancelling, setCancelling] = useState(false) // is the cancel box open?

  if (error) return <div className="page-x py-10"><ErrorNote text={error} onRetry={reload} /></div>
  if (!booking) return <div className="page-x py-10"><Loading /></div>

  const isMine = booking.user_id === user?.id
  const isActive = booking.status === 'pending' || booking.status === 'confirmed'
  // hold_until becomes empty when a booking is confirmed. So "cancelled and paid, but never confirmed"
  // means that the money came after the hold had ended.
  const paidTooLate = booking.status === 'cancelled' && booking.paid > 0 && booking.hold_until !== null

  function afterCancel(refund: number) {
    setCancelling(false)
    toast(`Booking cancelled. Money back: ${taka(refund)}`)
    reload()
    refreshUser() // used points came back
    window.dispatchEvent(new Event('bookings-changed')) // the reminder under the menu looks again
  }

  // Makes a PDF, or says that it did not work
  function savePdf(makePdf: typeof downloadReceipt) {
    makePdf(booking!, booking!.transactions).catch(() => toast('The PDF could not be made. Try again.'))
  }

  return (
    <div className="page-x py-10">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h1>Booking {booking.code}</h1>
        <Badge status={booking.status} />
      </div>

      {paidTooLate && (
        <p role="alert" className="mt-6 max-w-[70ch] rounded-panel border-2 border-danger p-4 font-semibold text-danger">
          You do not have these seats. The booking had already ended when your payment arrived, because the 10 minutes were over or it was cancelled. You get all of your {taka(booking.refunded)} back.
        </p>
      )}

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_auto]">
        <div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
            {!isMine && (
              <>
                <dt className="text-dusk">Customer</dt>
                <dd className="font-semibold">{booking.customer}</dd>
              </>
            )}
            <dt className="text-dusk">Date</dt>
            <dd className="font-semibold">{niceDate(booking.play_date)}</dd>
            <dt className="text-dusk">Time</dt>
            <dd className="font-semibold">{slotTime(booking)}</dd>
            <dt className="text-dusk">Zone</dt>
            <dd className="font-semibold">{booking.zone_name}</dd>
            <dt className="text-dusk">Seats</dt>
            <dd className="font-semibold">{booking.seat_labels}</dd>
            <dt className="text-dusk">Price</dt>
            <dd className="font-semibold">
              {taka(booking.total)}
              {booking.total < booking.seat_price && <span className="font-normal text-dusk"> after {taka(booking.seat_price - booking.total)} discount</span>}
            </dd>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            {isMine && booking.status === 'pending' && (
              <Link to="/checkout/$bookingId" params={{ bookingId }} className={buttonStyle()}>Pay {taka(booking.total)}</Link>
            )}
            {booking.status === 'cancelled' && isMine && <Link to="/book" className={buttonStyle()}>Book again</Link>}
            {/* FR-35 */}
            {booking.paid > 0 && <Button look="plain" onClick={() => savePdf(downloadReceipt)}>Download receipt</Button>}
            {booking.refunded > 0 && <Button look="plain" onClick={() => savePdf(downloadRefundSlip)}>Download refund slip</Button>}
            {/* FR-19: only before the start time */}
            {isMine && isActive && !booking.has_started && <Button look="danger" onClick={() => setCancelling(true)}>Cancel booking</Button>}
          </div>
          {isMine && isActive && booking.has_started && <p className="mt-4 text-dusk">This slot has started, so it can no longer be cancelled.</p>}
        </div>

        {/* FR-21 */}
        {booking.status === 'confirmed' && booking.type !== 'block' && (
          <div className="justify-self-start rounded-panel bg-brand p-5 text-center">
            <div className="overflow-hidden rounded-control bg-white"><QrCode text={booking.code} /></div>
            <p className="mt-3 text-xl font-extrabold">{booking.code}</p>
            <p className="text-base">Show this at the front desk.</p>
          </div>
        )}
      </div>

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-4">Payments and refunds</h2>
        <MoneyTable transactions={booking.transactions} />
      </section>

      {/* FR-30: only after a completed booking, once */}
      {isMine && booking.status === 'completed' && !booking.is_reviewed && (
        <section className="mt-12 max-w-3xl">
          <h2 className="mb-4">How was it?</h2>
          <ReviewForm booking={booking} onDone={reload} />
        </section>
      )}

      {cancelling && <CancelDialog booking={booking} onClose={() => setCancelling(false)} onCancelled={afterCancel} />}
    </div>
  )
}
