// FR-14: a slim line under the menu when a paid booking starts within 2 hours.
import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { niceTime } from '../../services/format'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { Booking } from '../../types'

const TWO_HOURS = 2 * 60 * 60 * 1000 // in milliseconds
const REFRESH_EVERY = 3 * 60 * 1000

// True when the start time is in the future, but less than 2 hours away
function startsSoon(booking: Booking) {
  const wait = new Date(`${booking.play_date}T${booking.start_time}`).getTime() - Date.now()
  return wait > 0 && wait <= TWO_HOURS
}

export function ReminderBar() {
  const { user } = useUser()
  const { data: bookings, reload } = useData<Booking[]>(user?.role === 'player' ? '/bookings' : null)

  // Load again every 3 minutes, and at once after a payment or a cancel ("bookings-changed" is our own signal)
  useEffect(() => {
    const timer = setInterval(reload, REFRESH_EVERY)
    window.addEventListener('bookings-changed', reload)
    return () => {
      clearInterval(timer)
      window.removeEventListener('bookings-changed', reload)
    }
  }, [reload])

  const next = bookings?.find((booking) => booking.status === 'confirmed' && startsSoon(booking))
  if (!next) return null

  return (
    <p className="page-x flex flex-wrap items-center gap-x-4 bg-ink py-1 text-white">
      <span>Your booking starts at {niceTime(next.start_time)}. {next.seat_labels}.</span>
      <Link to="/bookings/$bookingId" params={{ bookingId: String(next.id) }} className="flex min-h-11 items-center font-bold text-brand underline underline-offset-4">
        Show QR code
      </Link>
    </p>
  )
}
