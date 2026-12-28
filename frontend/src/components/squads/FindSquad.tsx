// FR-24: pick a game, a day and a time, then join a random squad that wants the same.
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { addDays, dayName, slotTime, today } from '../../services/format'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { FreeSlot, Game, Squad } from '../../types'
import { Button, buttonStyle } from '../shared/Button'
import { Chairs } from './Chairs'
import { Field, inputStyle } from '../shared/Field'
import { ErrorNote, Loading } from '../shared/Notice'

const partsOfDay = ['Morning', 'Afternoon', 'Evening', 'Night'] as const
const days = [0, 1, 2, 3, 4, 5, 6, 7] // today and the next 7 days

export function FindSquad({ firstGame }: { firstGame?: number }) {
  const { user } = useUser()
  const navigate = useNavigate()
  const here = useLocation({ select: (location) => location.href })

  const [gameId, setGameId] = useState(firstGame ?? 0) // 0 means "not chosen yet"
  const [date, setDate] = useState(today())
  const [slotId, setSlotId] = useState(0)
  const [errors, setErrors] = useState<{ game?: string; slot?: string }>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  const games = useData<Game[]>('/games')
  const slots = useData<FreeSlot[]>(`/bookings/free?date=${date}`) // tells which times have started

  const game = games.data?.find((g) => g.id === gameId)
  const slot = slots.data?.find((s) => s.id === slotId && !s.has_started)
  const dayIsOver = slots.data?.every((s) => s.has_started) ?? false

  async function findSquad(event: FormEvent) {
    event.preventDefault() // stops the browser from loading the page again
    const found = { game: game ? undefined : 'Choose a game.', slot: slot ? undefined : 'Choose a time.' }
    setErrors(found)
    setServerError('')
    if (found.game || found.slot) return

    setSending(true)
    try {
      const squad = await api.post<Squad>('/squads/find', { game_id: gameId, date, slot_id: slotId })
      await navigate({ to: '/squads/$squadId', params: { squadId: String(squad.id) } })
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <section className="page-x grid items-center gap-10 py-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <div>
        <h1>Coming alone? Find a squad</h1>
        <p className="mt-4 mb-6 max-w-[46ch]">
          Pick a game, a day and a time. You join random players who want the same, and you can chat before you meet.
        </p>

        {games.error && <ErrorNote text={games.error} onRetry={games.reload} />}
        {games.loading && <Loading />}
        {games.data && (
          <form onSubmit={findSquad} noValidate className="space-y-4">
            <Field label="Game" error={errors.game}>
              <select value={game ? gameId : 0} onChange={(e) => setGameId(Number(e.target.value))} className={inputStyle}>
                <option value={0}>Choose a game</option>
                {games.data.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.team_size} players)</option>)}
              </select>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Day">
                <select value={date} onChange={(e) => setDate(e.target.value)} className={inputStyle}>
                  {days.map((n) => addDays(today(), n)).map((day) => <option key={day} value={day}>{dayName(day)}</option>)}
                </select>
              </Field>

              <Field
                label="Time"
                error={errors.slot ?? (slots.error || undefined)}
                hint={dayIsOver ? 'No times are left on this day. Pick another day.' : undefined}
              >
                <select value={slot ? slotId : 0} onChange={(e) => setSlotId(Number(e.target.value))} disabled={!slots.data} className={inputStyle}>
                  <option value={0}>{slots.loading ? 'Loading times…' : 'Choose a time'}</option>
                  {partsOfDay.map((part) => (
                    <optgroup key={part} label={part}>
                      {slots.data?.filter((s) => s.part_of_day === part).map((s) => (
                        <option key={s.id} value={s.id} disabled={s.has_started}>
                          {slotTime(s)}{s.has_started ? ' (started)' : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>
            </div>

            {serverError && <ErrorNote text={serverError} />}

            {!user && <Link to="/login" search={{ next: here }} className={buttonStyle()}>Log in to find a squad</Link>}
            {user?.role === 'player' && <Button type="submit" disabled={sending}>{sending ? 'Finding a squad…' : 'Find a squad'}</Button>}
            {user && user.role !== 'player' && (
              <p className="font-semibold">Only player accounts can join a squad. <Link to="/manager/squads" className="underline underline-offset-4">See all squads</Link></p>
            )}
          </form>
        )}
      </div>

      <div>
        <img src="/photos/squad.jpg" alt="Players with headsets sitting in a row at PCs" className="aspect-video w-full rounded-panel object-cover" />
        {/* The chairs sit over the bottom edge of the photo */}
        <div className="relative mx-2.5 -mt-9 sm:mx-5 sm:-mt-11">
          <Chairs size={game?.team_size ?? 4} members={[{ id: 0, name: 'You' }]} myId={0} />
        </div>
        <p className="mx-2.5 mt-4 sm:mx-5">
          If nobody is waiting for the same game and time, we open a new squad with you in it. Others who pick the same join you.
        </p>
      </div>
    </section>
  )
}
