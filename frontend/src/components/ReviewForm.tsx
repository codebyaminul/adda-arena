// Placeholder. The real review form (FR-30) is made in another branch and replaces this file.
import type { Booking } from '../types'

export function ReviewForm({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  return <button type="button" className="min-h-11 underline" onClick={onDone}>Review {booking.code}</button>
}
