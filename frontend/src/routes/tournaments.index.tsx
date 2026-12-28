import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/tournaments/')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Tournaments</h1>
}
