// One form for two jobs at the desk, because both choose a day, a time and seats:
//   kind "walk-in" (FR-22): a customer without an account pays in cash
//   kind "block"   (FR-23): a seat cannot be used, for example because a PC is broken
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { addDays, slotTime, taka, today } from '../../services/format'
import { useData } from '../../services/useData'
import type { Booking, Seat, Slot, Zone } from '../../types'
import { Button } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { Modal } from '../shared/Modal'
import { ErrorNote, Loading } from '../shared/Notice'
import { useToast } from '../shared/Toast'

const BOOK_AHEAD_DAYS = 7 // the server has the same rule

type Errors = { name?: string; date?: string; slot?: string; seats?: string }
type Props = { kind: 'walk-in' | 'block'; firstDate: string; onClose: () => void; onDone: (booking: Booking) => void }

export function DeskSeatForm({ kind, firstDate, onClose, onDone }: Props) {
  const isWalkIn = kind === 'walk-in'
  const lastDate = addDays(today(), BOOK_AHEAD_DAYS)
  const toast = useToast()

  const [name, setName] = useState('') // the customer name, or the reason for a block
  // Start with the day that is open on the page. If that day cannot be booked, start with today.
  const [date, setDate] = useState(firstDate >= today() && firstDate <= lastDate ? firstDate : today())
  const [slotId, setSlotId] = useState('')
  const [zoneId, setZoneId] = useState('1')
  const [seatIds, setSeatIds] = useState<number[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  const { data: zones } = useData<Zone[]>('/zones')
  const { data: slots } = useData<Slot[]>('/slots')

  // At the desk a slot can be sold until it ends. Slots that are over are left out.
  const openSlots = (slots ?? []).filter((slot) => new Date(`${date}T${slot.end_time}`) > new Date())

  // Seats load after a day, time and zone are chosen. null means: load nothing yet.
  const seatPath = date && slotId ? `/bookings/seats?date=${date}&slot_id=${slotId}&zone_id=${zoneId}` : null
  const seats = useData<{ price: number; seats: Seat[] }>(seatPath)
  const total = (seats.data?.price ?? 0) * seatIds.length

  // Another day, time or zone has other free seats, so the chosen seats are cleared
  function changePlace(change: () => void) {
    change()
    setSeatIds([])
    setErrors({})
    setServerError('')
  }

  function toggleSeat(id: number) {
    setSeatIds(seatIds.includes(id) ? seatIds.filter((other) => other !== id) : [...seatIds, id])
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    // FR-03: check here first. The server checks everything again.
    const cleanName = name.trim()
    const found: Errors = {}
    if (isWalkIn && cleanName.length < 2) found.name = 'The name needs at least 2 letters.'
    if (!isWalkIn && cleanName.length < 3) found.name = 'The reason needs at least 3 letters.'
    if (!date || date < today() || date > lastDate) found.date = `Choose a day from today up to ${BOOK_AHEAD_DAYS} days ahead.`
    if (!slotId) found.slot = 'Choose a time.'
    else if (seatIds.length === 0) found.seats = 'Pick at least one seat.'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSending(true)
    setServerError('')
    const place = { date, slot_id: Number(slotId), seat_ids: seatIds }
    try {
      const booking = isWalkIn
        ? await api.post<Booking>('/desk/walk-in', { customer_name: cleanName, ...place })
        : await api.post<Booking>('/desk/block', { reason: cleanName, ...place })
      toast(isWalkIn ? `Walk-in saved, ${taka(booking.paid)} in cash` : `${booking.seat_labels} blocked`)
      onDone(booking)
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
      setSeatIds([])
      seats.reload() // maybe someone just took the seat, so show the free seats again
    }
  }

  return (
    <Modal title={isWalkIn ? 'Add a walk-in' : 'Block a seat'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-4">
        <Field label={isWalkIn ? 'Customer name' : 'Reason'} error={errors.name}>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            autoComplete="off"
            placeholder={isWalkIn ? '' : 'For example: monitor is broken'}
            className={inputStyle}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Day" error={errors.date}>
            <input
              type="date"
              value={date}
              min={today()}
              max={lastDate}
              onChange={(event) => changePlace(() => {
                setDate(event.target.value)
                setSlotId('')
              })}
              className={inputStyle}
            />
          </Field>
          <Field label="Time" error={errors.slot} hint={slots && date && openSlots.length === 0 ? 'No times left on this day.' : undefined}>
            <select value={slotId} onChange={(event) => changePlace(() => setSlotId(event.target.value))} className={`${inputStyle} py-1!`}>
              <option value="">Choose a time</option>
              {openSlots.map((slot) => <option key={slot.id} value={slot.id}>{slotTime(slot)}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Zone">
          <select value={zoneId} onChange={(event) => changePlace(() => setZoneId(event.target.value))} className={`${inputStyle} py-1!`}>
            {(zones ?? []).map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
          </select>
        </Field>

        <fieldset>
          <legend className="mb-1 font-bold">Seats</legend>
          {!seatPath && <p className="text-dusk">Choose a time to see the free seats.</p>}
          {seatPath && seats.loading && <Loading />}
          {seats.error && <ErrorNote text={seats.error} onRetry={seats.reload} />}
          {seatPath && !seats.loading && seats.data && (
            <div className="flex flex-wrap gap-2">
              {seats.data.seats.map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  disabled={!seat.is_free}
                  aria-pressed={seatIds.includes(seat.id)}
                  aria-label={seat.is_free ? seat.label : `${seat.label}, taken`}
                  onClick={() => toggleSeat(seat.id)}
                  className="min-h-11 min-w-[74px] rounded-control bg-haze px-2 font-semibold enabled:hover:bg-haze-dark disabled:cursor-not-allowed disabled:bg-white disabled:text-dusk disabled:line-through aria-pressed:bg-ink aria-pressed:text-brand aria-pressed:enabled:hover:bg-ink-soft"
                >
                  {seat.label}
                </button>
              ))}
            </div>
          )}
          {errors.seats && <p role="alert" className="mt-1 text-base font-semibold text-danger">{errors.seats}</p>}
        </fieldset>

        {isWalkIn && seatIds.length > 0 && <p className="text-xl font-bold">Take {taka(total)} in cash</p>}
        {serverError && <p role="alert" className="font-semibold text-danger">{serverError}</p>}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={sending}>{isWalkIn ? 'Save walk-in' : 'Block seat'}</Button>
          <Button look="plain" onClick={onClose}>Close</Button>
        </div>
      </form>
    </Modal>
  )
}
