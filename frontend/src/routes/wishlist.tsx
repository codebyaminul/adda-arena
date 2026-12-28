import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/wishlist')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Saved games</h1>
}
