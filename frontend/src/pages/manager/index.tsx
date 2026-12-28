// The front desk page: check-in, the bookings of one day, walk-ins and blocked seats.
// The chosen day and status are in the address, so "back" and "refresh" keep them:
//   /manager?date=2027-01-08&status=confirmed
import { createFileRoute } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/shared/Button'
import { CheckInBox } from '../../components/manager/CheckInBox'
import { DeskCancelBox } from '../../components/manager/DeskCancelBox'
import { DeskSeatForm } from '../../components/manager/DeskSeatForm'
import { DeskTable, shownStatus } from '../../components/manager/DeskTable'
import { inputStyle } from '../../components/shared/Field'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { isRealDate } from '../../services/check-date'
import { addDays, dayName, niceDate, today } from '../../services/format'
import { useData } from '../../services/useData'
import type { Booking } from '../../types'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'blocked']

type Search = { date?: string; status?: string }

export const Route = createFileRoute('/manager/')({
  // Anyone can type anything in the address bar, so we keep only values that make sense
  validateSearch: (search): Search => ({
    date: isRealDate(search.date) ? search.date : undefined,
    status: STATUSES.includes(String(search.status)) ? String(search.status) : undefined,
  }),
  component: Page,
})

function Page() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const date = search.date ?? today()

  const [form, setForm] = useState<'walk-in' | 'block' | null>(null) // which form is open
  const [cancelling, setCancelling] = useState<Booking | null>(null) // the booking in the "are you sure?" box
  const { data, error, loading, reload } = useData<Booking[]>(`/desk/bookings?date=${date}`)

  const goTo = (newDate: string) => navigate({ search: { ...search, date: newDate } })
  const shown = (data ?? []).filter((booking) => !search.status || shownStatus(booking) === search.status)

  return (
    <>
      <h1 className="mb-6">Front desk</h1>
      <CheckInBox onDone={reload} />

      <div className="mt-12 mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 aria-live="polite">{dayName(date) === niceDate(date) ? niceDate(date) : `${dayName(date)}, ${niceDate(date)}`}</h2>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setForm('walk-in')}>Add walk-in</Button>
          <Button look="plain" onClick={() => setForm('block')}>Block a seat</Button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex items-end gap-2">
          <Button look="plain" onClick={() => goTo(addDays(date, -1))} aria-label="Day before" className="px-3!"><ChevronLeft aria-hidden /></Button>
          <label>
            <span className="mb-1 block font-bold">Day</span>
            <input
              type="date"
              value={date}
              onChange={(event) => isRealDate(event.target.value) && goTo(event.target.value)}
              className={inputStyle}
            />
          </label>
          <Button look="plain" onClick={() => goTo(addDays(date, 1))} aria-label="Day after" className="px-3!"><ChevronRight aria-hidden /></Button>
        </div>
        {date !== today() && <Button look="plain" onClick={() => goTo(today())}>Go to today</Button>}
        <label className="w-full sm:w-48">
          <span className="mb-1 block font-bold">Status</span>
          <select
            value={search.status ?? ''}
            onChange={(event) => navigate({ search: { ...search, status: event.target.value || undefined } })}
            className={`${inputStyle} py-1!`}
          >
            <option value="">All</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && !data && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {data && shown.length > 0 && (
        // While another day is loading, the old table stays but looks faded
        <div className={loading ? 'opacity-50' : ''}>
          <DeskTable bookings={shown} onCancel={setCancelling} />
        </div>
      )}
      {data && !loading && shown.length === 0 && (
        <Empty text={search.status ? `No ${search.status} bookings on this day.` : 'No bookings on this day yet. Add a walk-in when a customer comes to the desk.'}>
          {search.status && (
            <Button onClick={() => navigate({ search: { ...search, status: undefined } })}>Show all bookings</Button>
          )}
        </Empty>
      )}

      {form && (
        <DeskSeatForm
          kind={form}
          firstDate={date}
          onClose={() => setForm(null)}
          onDone={(booking) => {
            setForm(null)
            navigate({ search: { date: booking.play_date } }) // show the day of the new booking
            reload()
          }}
        />
      )}
      {cancelling && (
        <DeskCancelBox
          booking={cancelling}
          onClose={() => setCancelling(null)}
          onDone={() => {
            setCancelling(null)
            reload()
          }}
        />
      )}
    </>
  )
}
