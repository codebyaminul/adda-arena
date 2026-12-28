import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/games/')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Games</h1>
}
