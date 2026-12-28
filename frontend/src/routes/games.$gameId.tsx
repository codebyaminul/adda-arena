import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/games/$gameId')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Game</h1>
}
