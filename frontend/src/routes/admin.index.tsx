import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/')({ component: Page })

function Page() {
  return <h1>Income</h1>
}
