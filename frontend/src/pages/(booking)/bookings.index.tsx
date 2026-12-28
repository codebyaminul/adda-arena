// FR-13: the player's own bookings: upcoming, past and cancelled.
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '../../components/shared/Badge'
import { buttonStyle } from '../../components/shared/Button'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { tabStyle } from '../../components/shared/tabs'
import { dayName, slotTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import type { Booking } from '../../types'

export const Route = createFileRoute('/(booking)/bookings/')({
  component: () => (
    <NeedLogin roles={['player']}>
      <Page />
    </NeedLogin>
  ),
})

type Tab = 'Upcoming' | 'Past' | 'Cancelled'

const emptyText: Record<Tab, string> = {
  Upcoming: 'You have no upcoming booking. Pick a time and your seat will be waiting.',
  Past: 'Your finished bookings will be listed here.',
  Cancelled: 'You have not cancelled anything.',
}

// Which tab does a booking belong to?
function tabOf(booking: Booking): Tab {
  if (booking.status === 'cancelled') return 'Cancelled'
  const isOver = new Date(`${booking.play_date}T${booking.end_time}`) < new Date()
  return booking.status === 'completed' || isOver ? 'Past' : 'Upcoming'
}

function Page() {
  const { data: bookings, error, loading, reload } = useData<Booking[]>('/bookings')
  const [tab, setTab] = useState<Tab>('Upcoming')

  const inTab = (name: Tab) => (bookings ?? []).filter((booking) => tabOf(booking) === name)
  // The server sends the newest first. For upcoming bookings the next one should be on top.
  const list = tab === 'Upcoming' ? inTab(tab).reverse() : inTab(tab)

  return (
    <div className="page-x py-10">
      <h1>My bookings</h1>

      <div role="group" aria-label="Which bookings" className="mt-6 mb-2 flex gap-6 border-b-2 border-haze">
        {(['Upcoming', 'Past', 'Cancelled'] as Tab[]).map((name) => (
          <button key={name} type="button" onClick={() => setTab(name)} aria-current={tab === name ? 'page' : undefined} className={tabStyle}>
            {name}{bookings && ` (${inTab(name).length})`}
          </button>
        ))}
      </div>

      {error && <ErrorNote text={error} onRetry={reload} />}
      {loading && !bookings && <Loading />}
      {bookings && list.length === 0 && (
        <div className="mt-6">
          <Empty text={emptyText[tab]}>
            {tab === 'Upcoming' && <Link to="/book" className={buttonStyle()}>Book a seat</Link>}
          </Empty>
        </div>
      )}

      <ul>
        {list.map((booking) => (
          <li key={booking.id} className="grid grid-cols-2 items-center gap-x-6 gap-y-3 border-b border-haze-dark py-4 md:grid-cols-[1.2fr_1.6fr_5rem_7rem_8rem]">
            <div>
              <p className="text-xl font-bold">{dayName(booking.play_date)}</p>
              <p>{slotTime(booking)}</p>
            </div>
            <div>
              <p className="font-semibold">{booking.zone_name}</p>
              <p className="text-base text-dusk">{booking.seat_labels}</p>
            </div>
            <p className="font-bold">{taka(booking.total)}</p>
            <div><Badge status={booking.status} /></div>
            {booking.status === 'pending' ? (
              <Link to="/checkout/$bookingId" params={{ bookingId: String(booking.id) }} className={`${buttonStyle()} col-span-2 md:col-span-1`}>Pay now</Link>
            ) : (
              <Link to="/bookings/$bookingId" params={{ bookingId: String(booking.id) }} aria-label={`Open booking ${booking.code}`} className={`${buttonStyle('plain')} col-span-2 md:col-span-1`}>Open</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
