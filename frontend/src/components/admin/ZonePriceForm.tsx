// FR-33: the prices of one zone, with an example that changes while the admin types.
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { taka } from '../../services/format'
import type { Zone } from '../../types'
import { Button } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { useToast } from '../shared/Toast'

const HIGHEST = 20000 // the server has the same limit

// Turns the typed text into a number. null means it is not a good price.
function readPrice(text: string, lowest: number) {
  const number = Number(text)
  const isFine = text.trim() !== '' && Number.isInteger(number) && number >= lowest && number <= HIGHEST
  return isFine ? number : null
}

export function ZonePriceForm({ zone, onSaved }: { zone: Zone; onSaved: () => void }) {
  const toast = useToast()
  const [day, setDay] = useState(String(zone.price_day))
  const [night, setNight] = useState(String(zone.price_night))
  const [extra, setExtra] = useState(String(zone.weekend_extra))
  const [showErrors, setShowErrors] = useState(false) // only after the first try to save
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  const dayPrice = readPrice(day, 1)
  const nightPrice = readPrice(night, 1)
  const extraPrice = readPrice(extra, 0) // 0 is fine: no extra on the weekend

  const priceError = `Type whole taka from 1 to ${HIGHEST.toLocaleString('en-US')}.`

  async function submit(event: FormEvent) {
    event.preventDefault()
    setShowErrors(true)
    if (dayPrice === null || nightPrice === null || extraPrice === null) return
    setSending(true)
    setServerError('')
    try {
      await api.put(`/zones/${zone.id}`, { price_day: dayPrice, price_night: nightPrice, weekend_extra: extraPrice })
      toast(`${zone.name} prices saved`)
      onSaved()
    } catch (problem) {
      setServerError(errorText(problem))
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-x-10 gap-y-4 border-t-2 border-ink py-8 lg:grid-cols-[220px_1fr]">
      <h2>{zone.name}</h2>
      <div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Before 6 PM" error={showErrors && dayPrice === null ? priceError : ''}>
            <input type="number" inputMode="numeric" value={day} onChange={(event) => setDay(event.target.value)} className={inputStyle} />
          </Field>
          <Field label="From 6 PM" error={showErrors && nightPrice === null ? priceError : ''}>
            <input type="number" inputMode="numeric" value={night} onChange={(event) => setNight(event.target.value)} className={inputStyle} />
          </Field>
          <Field label="Extra on Friday and Saturday" error={showErrors && extraPrice === null ? priceError.replace('from 1', 'from 0') : ''}>
            <input type="number" inputMode="numeric" value={extra} onChange={(event) => setExtra(event.target.value)} className={inputStyle} />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p>
            {nightPrice !== null && extraPrice !== null
              ? <>Example: Friday at 6 PM costs {taka(nightPrice)} + {taka(extraPrice)} = <strong>{taka(nightPrice + extraPrice)}</strong></>
              : 'Type the evening price and the extra to see an example.'}
          </p>
          <Button type="submit" disabled={sending}>Save {zone.name} prices</Button>
        </div>
        {serverError && <p role="alert" className="mt-3 font-semibold text-danger">{serverError}</p>}
      </div>
    </form>
  )
}
