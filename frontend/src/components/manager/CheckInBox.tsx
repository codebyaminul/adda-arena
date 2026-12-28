// FR-21: the check-in box at the top of the front desk page.
// Type the booking code, or scan the QR code with the camera.
import { QrCode } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { dayName, slotTime } from '../../services/format'
import type { Booking } from '../../types'
import { Badge } from '../shared/Badge'
import { Button } from '../shared/Button'
import { inputStyle } from '../shared/Field'
import { QrScanner } from './QrScanner'

type CheckInAnswer = { booking: Booking; points: number }

// onDone tells the page to load the list of bookings again
export function CheckInBox({ onDone }: { onDone: () => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [scanning, setScanning] = useState(false) // true while the camera box is open
  const [found, setFound] = useState<Booking | null>(null) // the booking shown under the form
  const [message, setMessage] = useState('')

  // Both buttons and the camera use this function. It clears the old answer first.
  async function run(work: (cleanCode: string) => Promise<void>, typedCode: string) {
    const cleanCode = typedCode.trim().toUpperCase()
    setError('')
    setMessage('')
    setFound(null)
    if (!cleanCode) return setError('Type the booking code.')
    setSending(true)
    try {
      await work(cleanCode)
    } catch (problem) {
      setError(errorText(problem))
    } finally {
      setSending(false)
    }
  }

  async function checkIn(cleanCode: string) {
    const answer = await api.post<CheckInAnswer>('/desk/check-in', { code: cleanCode })
    setFound(answer.booking)
    setMessage(
      answer.points > 0
        ? `${answer.booking.customer} is checked in and gets ${answer.points} points.`
        : `${answer.booking.customer} is checked in.`,
    )
    setCode('')
    onDone()
  }

  // Only shows the booking. It changes nothing.
  async function lookUp(cleanCode: string) {
    setFound(await api.get<Booking>('/desk/find?code=' + encodeURIComponent(cleanCode)))
  }

  function submit(event: FormEvent) {
    event.preventDefault() // stop the browser from loading the page again
    run(checkIn, code)
  }

  return (
    <section aria-label="Check in" className="rounded-panel bg-brand p-5 sm:p-7">
      <form onSubmit={submit} noValidate>
        <label htmlFor="booking-code" className="mb-1 block font-bold">Booking code</label>
        <div className="flex flex-wrap gap-3">
          <input
            id="booking-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="ADDA-7KQ2M"
            autoComplete="off"
            maxLength={12}
            aria-invalid={error !== ''}
            aria-describedby="check-in-answer"
            className={`${inputStyle} uppercase placeholder:text-dusk sm:max-w-64`}
          />
          <Button type="submit" disabled={sending}>Check in</Button>
          <Button look="plain" disabled={sending} onClick={() => setScanning(true)}>
            <QrCode aria-hidden size={20} /> Scan QR code
          </Button>
          <Button look="plain" disabled={sending} onClick={() => run(lookUp, code)}>Show booking</Button>
        </div>
      </form>

      {/* role="status" makes a screen reader say the answer aloud */}
      <div id="check-in-answer" role="status">
        {error && <p className="mt-3 font-semibold text-danger">{error}</p>}
        {message && <p className="mt-3 text-xl font-bold">{message}</p>}
        {found && (
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <strong>{found.code}</strong>
            <span>{found.customer}</span>
            <span>{found.seat_labels}</span>
            <span>{dayName(found.play_date)}, {slotTime(found)}</span>
            <Badge status={found.type === 'block' && found.status === 'confirmed' ? 'blocked' : found.status} />
          </p>
        )}
      </div>

      {scanning && (
        <QrScanner
          onClose={() => setScanning(false)}
          onCode={(scannedCode) => {
            setScanning(false)
            setCode(scannedCode)
            run(checkIn, scannedCode)
          }}
        />
      )}
    </section>
  )
}
