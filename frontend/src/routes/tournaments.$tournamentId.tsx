import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/tournaments/$tournamentId')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Tournament</h1>
}
