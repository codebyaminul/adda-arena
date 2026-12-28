// FR-07, FR-08, FR-09: free seats and prices by day, time and zone.
// Used on the home page and on /book. Choosing a cell opens /book?date=...&slot=...&zone=...
import { useNavigate, useSearch } from '@tanstack/react-router'
import { Fragment, useEffect, useState } from 'react'
import { addDays, dayName, niceTime, slotTime, taka, today } from '../../services/format'
import { useData } from '../../services/useData'
import type { FreeSlot, PartOfDay } from '../../types'
import { ErrorNote, Loading } from '../shared/Notice'

const DAYS = [0, 1, 2, 3, 4, 5, 6, 7] // today and 7 days ahead
const GROUPS: PartOfDay[] = ['Morning', 'Afternoon', 'Evening', 'Night']

// Eight days must fit next to each other, so the month is left out: "Fri 8 Jan" becomes "Fri 8"
const shortDay = (day: string) => dayName(day).split(' ').slice(0, 2).join(' ')

export function SlotBoard() {
  const navigate = useNavigate()
  // What is already chosen in the address. On the home page this is empty.
  const chosen: { date?: string; slot?: number; zone?: number } = useSearch({ strict: false })

  const [date, setDate] = useState(chosen.date ?? today())
  const [pickedByPerson, setPickedByPerson] = useState(chosen.date !== undefined)
  const { data: slots, error, loading, reload } = useData<FreeSlot[]>(`/bookings/free?date=${date}`)

  // When the last slot of today has started, open the board on tomorrow.
  // We do this only if the person has not picked a day.
  const dayIsOver = slots !== null && slots.every((slot) => slot.has_started)
  useEffect(() => {
    if (!pickedByPerson && dayIsOver && date === today()) setDate(addDays(today(), 1))
  }, [pickedByPerson, dayIsOver, date])

  // If the address changes (for example with the Back button), show that day
  useEffect(() => {
    if (chosen.date) setDate(chosen.date)
  }, [chosen.date])

  function chooseDay(newDate: string) {
    setPickedByPerson(true)
    setDate(newDate)
  }

  return (
    <section aria-label="Free seats">
      {/* 8 days in one row on a computer, two rows of 4 on a phone */}
      <div role="group" aria-label="Day" className="mb-3 grid grid-cols-4 gap-1 sm:grid-cols-[repeat(8,auto)]">
        {DAYS.map((number) => {
          const day = addDays(today(), number)
          return (
            <button
              key={day}
              type="button"
              aria-pressed={day === date}
              onClick={() => chooseDay(day)}
              className="min-h-11 border-b-[3px] border-haze text-[15px] leading-tight font-semibold hover:border-dusk aria-pressed:border-ink aria-pressed:font-extrabold"
            >
              {shortDay(day)}
            </button>
          )
        })}
      </div>

      {error && <ErrorNote text={error} onRetry={reload} />}
      {!slots && loading && <div className="min-h-[560px]"><Loading /></div>}

      {slots && (
        <table aria-busy={loading} className={`w-full table-fixed border-separate border-spacing-1 ${loading ? 'opacity-50' : ''}`}>
          <thead>
            <tr className="text-base leading-tight">
              <th scope="col" className="w-[25%] text-left font-bold">Time</th>
              {slots[0]?.zones.map((zone) => (
                <th key={zone.zone_id} scope="col" className={`pb-1 font-bold ${zone.zone_id === chosen.zone ? 'underline decoration-brand decoration-4 underline-offset-4' : ''}`}>
                  {zone.zone_name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map((group) => (
              <Fragment key={group}>
                <tr>
                  <th scope="colgroup" colSpan={4} className="pt-2 text-left text-base font-semibold text-dusk">{group}</th>
                </tr>
                {slots.filter((slot) => slot.part_of_day === group).map((slot) => (
                  <tr key={slot.id}>
                    <th scope="row" className="text-left text-base leading-tight font-semibold">
                      {niceTime(slot.start_time)} <span className="inline-block">to {niceTime(slot.end_time)}</span>
                    </th>
                    {slot.zones.map((zone) => {
                      const isChosen = date === chosen.date && slot.id === chosen.slot && zone.zone_id === chosen.zone
                      const closed = slot.has_started ? 'Over' : zone.free === 0 ? 'Full' : ''
                      return (
                        <td key={zone.zone_id} className="p-0">
                          <button
                            type="button"
                            disabled={closed !== '' || loading}
                            aria-pressed={isChosen}
                            aria-label={`${zone.zone_name}, ${slotTime(slot)}, ${closed || `${taka(zone.price)}, ${zone.free} left`}`}
                            onClick={() =>
                              navigate({ to: '/book', search: { date, slot: slot.id, zone: zone.zone_id }, hash: 'seats' })
                            }
                            className="min-h-[52px] w-full rounded-[4px] bg-haze leading-tight enabled:hover:bg-haze-dark disabled:cursor-not-allowed disabled:bg-transparent disabled:text-dusk aria-pressed:bg-ink aria-pressed:text-brand"
                          >
                            {closed || (
                              <>
                                <span className="block font-bold">{taka(zone.price)}</span>
                                <span className="block text-[15px]">{zone.free} left</span>
                              </>
                            )}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
