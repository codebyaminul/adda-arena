// FR-19: shows exactly how much money comes back, before the player cancels.
import { useState } from 'react'
import { api, errorText } from '../../services/api'
import { taka } from '../../services/format'
import type { Booking } from '../../types'
import { Button } from '../shared/Button'
import { Modal } from '../shared/Modal'

const PLAYER_REFUND = 60 // percent, the same number as in the back end

type Props = { booking: Booking; onClose: () => void; onCancelled: (refund: number) => void }

export function CancelDialog({ booking, onClose, onCancelled }: Props) {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  // Whole taka only, rounded down, just like the server does it
  const refund = Math.floor(((booking.paid - booking.refunded) * PLAYER_REFUND) / 100)

  async function cancel() {
    setSending(true)
    setError('')
    try {
      const answer = await api.post<{ refund: number }>(`/bookings/${booking.id}/cancel`)
      onCancelled(answer.refund) // the real amount from the server
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title="Cancel this booking?" onClose={onClose}>
      <dl className="grid grid-cols-[1fr_auto] gap-y-2">
        <dt>You paid</dt>
        <dd className="text-right font-bold">{taka(booking.paid)}</dd>
        <dt className="border-t-2 border-haze pt-2 text-xl font-bold">You get back</dt>
        <dd className="border-t-2 border-haze pt-2 text-right text-xl font-extrabold">{taka(refund)}</dd>
      </dl>
      <p className="mt-4">
        {booking.paid === 0
          ? 'You have not paid anything yet, so no money comes back.'
          : `You get ${PLAYER_REFUND}% back when you cancel before the start time.`}{' '}
        {booking.points_used > 0 && `Your ${booking.points_used} points come back too. `}
        Your seats become free for other players.
      </p>
      {error && <p role="alert" className="mt-4 font-semibold text-danger">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button look="danger" onClick={cancel} disabled={sending}>{sending ? 'Cancelling…' : 'Cancel booking'}</Button>
        <Button look="plain" onClick={onClose} disabled={sending}>Keep booking</Button>
      </div>
    </Modal>
  )
}
