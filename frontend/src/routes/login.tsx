import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  // "next" is the page to go back to after login. Only pages of this site are allowed.
  validateSearch: (search: Record<string, unknown>): { next?: string } =>
    typeof search.next === 'string' && /^\/(?![/\\])/.test(search.next) ? { next: search.next } : {},
  component: Page,
})

function Page() {
  return <h1 className="page-x py-16">Log in</h1>
}
