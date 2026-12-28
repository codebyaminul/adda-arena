import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/manager/squads')({ component: Page })

function Page() {
  return <h1>Squads</h1>
}
