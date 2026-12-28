import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/bookings/')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">My bookings</h1>
}
