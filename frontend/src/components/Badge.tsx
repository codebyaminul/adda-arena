// A small coloured word for a status, such as "confirmed" or "rejected".
const colours: Record<string, string> = {
  confirmed: 'bg-brand text-ink',
  approved: 'bg-brand text-ink',
  open: 'bg-brand text-ink',
  success: 'bg-brand text-ink',
  completed: 'bg-ink text-white',
  full: 'bg-ink text-white',
  finished: 'bg-ink text-white',
  cancelled: 'bg-white text-danger ring-2 ring-inset ring-danger',
  rejected: 'bg-white text-danger ring-2 ring-inset ring-danger',
  failed: 'bg-white text-danger ring-2 ring-inset ring-danger',
}

export function Badge({ status }: { status: string }) {
  const colour = colours[status] ?? 'bg-haze text-ink' // pending, closed and anything else
  const words = status.replace('_', '-')
  return (
    <span className={`inline-block rounded-full px-3 py-0.5 text-base font-semibold whitespace-nowrap ${colour}`}>
      {words[0].toUpperCase() + words.slice(1)}
    </span>
  )
}
