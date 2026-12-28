import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/squads/')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Find a squad</h1>
}
