// FR-10: the seats of one zone as a small floor map. The player picks 1 to 10 seats and holds them.
import { useLocation, useNavigate } from '@tanstack/react-router'
import { Check, Gamepad2, Monitor, Users, X } from 'lucide-react'
import { useState } from 'react'
import { api, errorText } from '../../services/api'
import { dayName, slotTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { Booking, FreeSlot, Seat } from '../../types'
import { Button } from '../shared/Button'
import { ErrorNote, Loading } from '../shared/Notice'

const MAX_SEATS = 10

// Free, chosen and taken differ in colour, border, icon and words, so nobody needs to see colours
const looks = {
  free: 'border-2 border-ink bg-white enabled:hover:bg-haze-dark',
  chosen: 'border-2 border-ink bg-ink text-brand',
  taken: 'border-2 border-dashed border-dusk/60 text-dusk cursor-not-allowed',
}

type Props = { date: string; slotId: number; zoneId: number }

export function SeatPicker({ date, slotId, zoneId }: Props) {
  const navigate = useNavigate()
  const here = useLocation({ select: (location) => location.href })
  const { user, checking } = useUser()

  const seatList = useData<{ price: number; seats: Seat[] }>(`/bookings/seats?date=${date}&slot_id=${slotId}&zone_id=${zoneId}`)
  const dayList = useData<FreeSlot[]>(`/bookings/free?date=${date}`) // for the name of the zone and the time

  const [picked, setPicked] = useState<number[]>([]) // seat ids
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const error = seatList.error || dayList.error
  if (error) return <ErrorNote text={error} onRetry={() => { seatList.reload(); dayList.reload() }} />
  if (!seatList.data || !dayList.data) return <Loading />

  const { price, seats } = seatList.data
  const slot = dayList.data.find((one) => one.id === slotId)
  const zoneName = slot?.zones.find((one) => one.zone_id === zoneId)?.zone_name ?? 'Seats'

  // A seat that was taken by someone else in the meantime no longer counts as picked
  const chosen = picked.filter((id) => seats.find((seat) => seat.id === id)?.is_free)
  const total = price * chosen.length
  const seatWord = chosen.length === 1 ? 'seat' : 'seats'

  // Rooms are big, consoles are fewer, PCs stand in rows of 5 on a computer screen and 4 on a phone
  const isRoom = seats.length <= 2
  const columns = isRoom ? 'grid-cols-2' : seats.length <= 6 ? 'grid-cols-3' : 'grid-cols-4 sm:grid-cols-5'
  const Icon = isRoom ? Users : seats.length <= 6 ? Gamepad2 : Monitor

  function toggle(id: number) {
    setMessage('')
    if (chosen.includes(id)) return setPicked(chosen.filter((one) => one !== id))
    if (chosen.length === MAX_SEATS) return setMessage(`You can book at most ${MAX_SEATS} seats at once.`)
    setPicked([...chosen, id])
  }

  async function hold() {
    if (!user) return navigate({ to: '/login', search: { next: here } })
    setSending(true)
    setMessage('')
    try {
      const booking = await api.post<Booking>('/bookings', { date, slot_id: slotId, seat_ids: chosen })
      navigate({ to: '/checkout/$bookingId', params: { bookingId: String(booking.id) } })
    } catch (problem) {
      // For example: someone else was faster. Show the reason and load the seats again.
      setMessage(errorText(problem))
      setSending(false)
      seatList.reload()
    }
  }

  return (
    <div>
      <h2>{zoneName}</h2>
      <p className="mt-2">
        {dayName(date)}, {slot ? slotTime(slot) : ''}. {taka(price)} {isRoom ? 'for a room with 4 PCs' : 'a seat'}.
      </p>

      {slot?.has_started ? (
        <p className="mt-6 rounded-panel bg-haze p-6">This time has already started. Pick a later one on the board.</p>
      ) : (
        <>
          <ul aria-label="What the seats mean" className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-base">
            <li className="flex items-center gap-2"><span className="size-5 rounded-[4px] border-2 border-ink bg-white" /> Free</li>
            <li className="flex items-center gap-2">
              <span className="grid size-5 place-items-center rounded-[4px] bg-ink text-brand"><Check size={14} strokeWidth={3} aria-hidden /></span> Your pick
            </li>
            <li className="flex items-center gap-2">
              <span className="grid size-5 place-items-center rounded-[4px] border-2 border-dashed border-dusk/60 text-dusk"><X size={12} aria-hidden /></span> Taken
            </li>
          </ul>

          {/* The room, seen from above */}
          <div className="mt-3 rounded-panel bg-haze p-3 sm:p-5">
            <div className={`grid gap-2 ${columns}`}>
              {seats.map((seat) => {
                const state = !seat.is_free ? 'taken' : chosen.includes(seat.id) ? 'chosen' : 'free'
                return (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={!seat.is_free || sending}
                    aria-pressed={state === 'chosen'}
                    aria-label={`${seat.label}, ${state === 'chosen' ? 'your pick' : state}`}
                    onClick={() => toggle(seat.id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-control text-base leading-none font-bold ${isRoom ? 'min-h-32' : 'min-h-16'} ${looks[state]}`}
                  >
                    {state === 'taken' ? <X size={20} aria-hidden /> : state === 'chosen' ? <Check size={20} strokeWidth={3} aria-hidden /> : <Icon size={20} aria-hidden />}
                    {seat.label}
                  </button>
                )
              })}
            </div>
            <p className="mt-4 border-t-2 border-haze-dark pt-2 text-center text-base text-dusk">Entrance and front desk</p>
          </div>

          <div className="mt-5" aria-live="polite">
            {message && <p role="alert" className="mb-3 font-semibold text-danger">{message}</p>}
            {user && user.role !== 'player' ? (
              <p>Only player accounts can book online. Use the front desk page for a walk-in.</p>
            ) : (
              <>
                <Button onClick={hold} disabled={chosen.length === 0 || sending || checking} className="w-full">
                  {chosen.length === 0 ? 'Pick a seat first' : sending ? 'Holding your seats…' : `Hold ${chosen.length} ${seatWord}, ${taka(total)}`}
                </Button>
                <p className="mt-2 text-base text-dusk">
                  {user ? 'We hold the seats for 10 minutes while you pay.' : 'You log in first. Then pick your seats and pay within 10 minutes.'}
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
