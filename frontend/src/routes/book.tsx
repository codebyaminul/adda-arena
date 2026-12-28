import { createFileRoute } from '@tanstack/react-router'

type Search = { date?: string; slot?: number; zone?: number }

export const Route = createFileRoute('/book')({
  // The choice is kept in the address, so the page can be shared and refreshed
  validateSearch: (search: Record<string, unknown>): Search => ({
    date: typeof search.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(search.date) ? search.date : undefined,
    slot: Number(search.slot) || undefined,
    zone: Number(search.zone) || undefined,
  }),
  component: Page,
})

function Page() {
  return <h1 className="page-x py-16">Book a seat</h1>
}
