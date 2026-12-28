import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/users')({ component: Page })

function Page() {
  return <h1>Users</h1>
}
