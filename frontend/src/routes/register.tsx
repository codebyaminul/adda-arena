import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Create an account</h1>
}
