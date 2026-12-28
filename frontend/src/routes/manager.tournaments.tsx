import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/manager/tournaments')({ component: Page })

function Page() {
  return <h1>Tournaments</h1>
}
