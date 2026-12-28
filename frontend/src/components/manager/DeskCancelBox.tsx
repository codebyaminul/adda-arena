// FR-20: "are you sure?" before the café cancels a booking. The customer gets 100% back.
// The same box unblocks a blocked seat (FR-23).
import { useState } from 'react'
import { api, errorText } from '../../services/api'
import { dayName, slotTime, taka } from '../../services/format'
import type { Booking } from '../../types'
import { Button } from '../shared/Button'
import { Modal } from '../shared/Modal'
import { useToast } from '../shared/Toast'

// What happens with the money, in plain words
function moneyText(booking: Booking) {
  if (booking.paid === 0) return 'Nothing was paid, so there is no refund.'
  if (booking.type === 'walk_in') return `Give ${taka(booking.paid)} back in cash. That is 100% of what was paid.`
  return `${booking.customer} gets ${taka(booking.paid)} back. That is 100% of what was paid.`
}

type Props = { booking: Booking; onClose: () => void; onDone: () => void }

export function DeskCancelBox({ booking, onClose, onDone }: Props) {
  const toast = useToast()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const isBlock = booking.type === 'block'

  async function cancel() {
    setSending(true)
    setError('')
    try {
      const { refund } = await api.post<{ refund: number }>(`/desk/bookings/${booking.id}/cancel`)
      if (isBlock) toast(`${booking.seat_labels} can be booked again`)
      else toast(refund > 0 ? `Booking cancelled, ${taka(refund)} refunded` : 'Booking cancelled')
      onDone()
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title={isBlock ? `Unblock ${booking.seat_labels}?` : 'Cancel this booking?'} onClose={onClose}>
      <p>{isBlock ? `Reason: ${booking.customer}` : `${booking.customer}, ${booking.seat_labels}`}</p>
      <p>{dayName(booking.play_date)}, {slotTime(booking)}</p>
      <p className="mt-4 text-xl font-bold">{isBlock ? 'Customers can book the seat again.' : moneyText(booking)}</p>
      {error && <p role="alert" className="mt-3 font-semibold text-danger">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {isBlock
          ? <Button onClick={cancel} disabled={sending}>Unblock seat</Button>
          : <Button look="danger" onClick={cancel} disabled={sending}>Cancel booking</Button>}
        <Button look="plain" onClick={onClose}>{isBlock ? 'Keep it blocked' : 'Keep booking'}</Button>
      </div>
    </Modal>
  )
}
