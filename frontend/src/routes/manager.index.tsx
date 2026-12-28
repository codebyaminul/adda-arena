import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/manager/')({ component: Page })

function Page() {
  return <h1>Front desk</h1>
}
