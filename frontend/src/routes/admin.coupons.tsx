import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/coupons')({ component: Page })

function Page() {
  return <h1>Coupons</h1>
}
