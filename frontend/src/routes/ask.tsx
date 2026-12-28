import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/ask')({ component: Page })

function Page() {
  return <h1 className="page-x py-16">Ask Adda</h1>
}
