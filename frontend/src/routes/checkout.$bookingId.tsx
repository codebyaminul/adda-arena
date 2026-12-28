import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/checkout/$bookingId')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Pay for your booking</h1>
}
