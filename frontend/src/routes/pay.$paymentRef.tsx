import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/pay/$paymentRef')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Demo payment</h1>
}
