// FR-07 to FR-10: pick a time on the board, then pick seats.
import { createFileRoute } from '@tanstack/react-router'
import { SeatPicker } from '../../components/booking/SeatPicker'
import { SlotBoard } from '../../components/booking/SlotBoard'

type Search = { date?: string; slot?: number; zone?: number }

export const Route = createFileRoute('/(booking)/book')({
  // The choice is kept in the address, so the page can be shared and refreshed
  validateSearch: (search: Record<string, unknown>): Search => ({
    date: typeof search.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(search.date) ? search.date : undefined,
    slot: Number(search.slot) || undefined,
    zone: Number(search.zone) || undefined,
  }),
  component: Page,
})

function Page() {
  const { date, slot, zone } = Route.useSearch()

  return (
    <div className="page-x py-10">
      <h1>Book a seat</h1>
      <p className="mt-3 max-w-[60ch]">Pick a time, choose your seats and pay online. Each slot is 2 hours.</p>

      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <SlotBoard />

        {/* The address ends with #seats after choosing a time, so a phone scrolls down to this part */}
        <section id="seats" aria-label="Seats" className="scroll-mt-4">
          {date && slot && zone ? (
            // The key makes a fresh seat map for every new choice, so old picks are forgotten
            <SeatPicker key={`${date} ${slot} ${zone}`} date={date} slotId={slot} zoneId={zone} />
          ) : (
            <div className="rounded-panel bg-haze p-6 sm:p-8">
              <h2>Pick a time first</h2>
              <p className="mt-3">Press a price on the board. Then the seats of that zone appear here.</p>
              <p className="mt-3">Prices are for one seat. A squad room is one price for 4 PCs. Evenings from 6 PM, Fridays and Saturdays cost a little more.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
