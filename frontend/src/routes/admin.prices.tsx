import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/prices')({ component: Page })

function Page() {
  return <h1>Prices</h1>
}
