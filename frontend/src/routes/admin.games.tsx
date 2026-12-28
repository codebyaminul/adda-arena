import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/games')({ component: Page })

function Page() {
  return <h1>Games</h1>
}
