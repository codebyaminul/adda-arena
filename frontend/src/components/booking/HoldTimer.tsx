// FR-12: counts down the 10 minutes that the seats are held.
import { useEffect, useState } from 'react'

// until is local time as text, for example "2027-01-08 18:10:00"
const secondsLeft = (until: string) => Math.max(0, Math.ceil((new Date(until.replace(' ', 'T')).getTime() - Date.now()) / 1000))

type Props = { until: string; onEnd: () => void }

export function HoldTimer({ until, onEnd }: Props) {
  const [left, setLeft] = useState(() => secondsLeft(until))

  // Look at the clock every second. Counting down by ourselves would go wrong when the tab sleeps.
  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsLeft(until)), 1000)
    return () => clearInterval(timer)
  }, [until])

  useEffect(() => {
    if (left === 0) onEnd()
  }, [left, onEnd])

  const minutes = Math.floor(left / 60)
  const seconds = String(left % 60).padStart(2, '0') // 5 becomes "05"
  return (
    <span role="timer" className="font-extrabold tabular-nums">
      {minutes}:{seconds}
    </span>
  )
}
