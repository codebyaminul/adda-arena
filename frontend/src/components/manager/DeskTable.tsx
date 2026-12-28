// The table of one day on the front desk page.
import { slotTime, taka } from '../../services/format'
import type { Booking } from '../../types'
import { Badge } from '../shared/Badge'

// In the database a blocked seat is a "confirmed" booking. On the page we call it "blocked".
export const shownStatus = (booking: Booking) =>
  booking.type === 'block' && booking.status === 'confirmed' ? 'blocked' : booking.status

// The server refuses to cancel a finished booking or a slot that has started, so we show no button then
const canCancel = (booking: Booking) =>
  !booking.has_started && (booking.status === 'confirmed' || booking.status === 'pending')

function customerName(booking: Booking) {
  if (booking.type === 'block') return `Blocked: ${booking.customer}`
  if (booking.type === 'walk_in') return `${booking.customer} (walk-in)`
  return booking.customer
}

type Props = { bookings: Booking[]; onCancel: (booking: Booking) => void }

export function DeskTable({ bookings, onCancel }: Props) {
  return (
    // On a phone only this box scrolls sideways, not the whole page
    <div tabIndex={0} role="region" aria-label="Bookings of this day" className="relative overflow-x-auto">
      <table className="w-full min-w-[900px] text-left">
        <thead className="border-b-2 border-ink">
          <tr>
            <th className="py-2 pr-4">Time</th>
            <th className="py-2 pr-4">Customer</th>
            <th className="py-2 pr-4">Seats</th>
            <th className="py-2 pr-4">Code</th>
            <th className="py-2 pr-4">Status</th>
            <th className="py-2 pr-4 text-right">Paid</th>
            <th className="py-2"><span className="sr-only">Cancel</span></th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} className="h-14 border-b border-haze-dark">
              <td className="pr-4 whitespace-nowrap">{slotTime(booking)}</td>
              <td className="pr-4 font-semibold">{customerName(booking)}</td>
              <td className="pr-4">{booking.seat_labels}</td>
              <td className="pr-4 whitespace-nowrap">{booking.code}</td>
              <td className="pr-4"><Badge status={shownStatus(booking)} /></td>
              <td className="pr-4 text-right whitespace-nowrap tabular-nums">
                {taka(booking.paid)}
                {booking.refunded > 0 && <span className="block text-base text-dusk">{taka(booking.refunded)} given back</span>}
              </td>
              <td className="text-right">
                {canCancel(booking) && (
                  <button
                    type="button"
                    onClick={() => onCancel(booking)}
                    aria-label={`${booking.type === 'block' ? 'Unblock' : 'Cancel booking'} ${booking.code}`}
                    className="min-h-11 px-2 font-bold text-danger underline underline-offset-4 whitespace-nowrap"
                  >
                    {booking.type === 'block' ? 'Unblock seat' : 'Cancel booking'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
