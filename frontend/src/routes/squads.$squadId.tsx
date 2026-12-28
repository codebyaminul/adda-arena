import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/squads/$squadId')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Squad</h1>
}
