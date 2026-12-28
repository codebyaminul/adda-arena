// What a page shows when there is no data yet: loading, an error, or an empty list.
import type { ReactNode } from 'react'

export const Loading = () => (
  <p role="status" className="py-10 text-dusk">
    Loading…
  </p>
)

export function ErrorNote({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-panel border-2 border-danger p-4 font-semibold text-danger">
      {text}
      {onRetry && (
        <button type="button" onClick={onRetry} className="ml-3 min-h-11 underline underline-offset-4">
          Try again
        </button>
      )}
    </div>
  )
}

// An empty list should tell the person what to do next
export function Empty({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="rounded-panel bg-haze p-6">
      <p className="mb-4 last:mb-0">{text}</p>
      {children}
    </div>
  )
}
