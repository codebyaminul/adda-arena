// FR-05: "Save" or "Saved" next to a game.
import { useState } from 'react'

type Props = { name: string; saved: boolean; onToggle: () => Promise<void> }

export function SaveButton({ name, saved, onToggle }: Props) {
  const [sending, setSending] = useState(false)

  async function press() {
    setSending(true)
    await onToggle()
    setSending(false)
  }

  const look = saved ? 'bg-ink text-brand' : 'bg-transparent enabled:hover:bg-white'
  return (
    <button
      type="button"
      onClick={press}
      disabled={sending}
      aria-pressed={saved} // a screen reader says "pressed" when the game is saved
      aria-label={`Save ${name}`}
      className={`min-h-11 min-w-[88px] shrink-0 rounded-full border-2 border-ink px-4 font-bold disabled:opacity-60 ${look}`}
    >
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}
