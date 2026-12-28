// FR-27: the box where the manager adds or edits a tournament.
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { useData } from '../../services/useData'
import type { Game, Tournament } from '../../types'
import { Button } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { Modal } from '../shared/Modal'
import { ErrorNote } from '../shared/Notice'

type Props = {
  tournament: Tournament | null // null = a new one
  onClose: () => void
  onSaved: (message: string) => void
}

export function TournamentForm({ tournament, onClose, onSaved }: Props) {
  const games = useData<Game[]>('/games')
  // Inputs work with text, so numbers are kept as text until we send them
  const [form, setForm] = useState({
    title: tournament?.title ?? '',
    game_id: String(tournament?.game_id ?? ''),
    starts_at: tournament?.starts_at.slice(0, 16).replace(' ', 'T') ?? '', // the date input wants "2027-01-08T16:00"
    max_teams: String(tournament?.max_teams ?? '8'),
    entry_fee: String(tournament?.entry_fee ?? '0'),
    prize: tournament?.prize ?? '',
    status: tournament?.status ?? 'open',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  // Makes the change handler for one field, so we do not write it seven times
  const change = (name: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm({ ...form, [name]: event.target.value })

  // The same rules as on the server (backend/src/tournaments/tournaments.routes.js)
  function check() {
    const found: Record<string, string> = {}
    const teams = Number(form.max_teams)
    const fee = Number(form.entry_fee)
    if (form.title.trim().length < 3) found.title = 'Title needs at least 3 letters.'
    if (!form.game_id) found.game_id = 'Choose a game.'
    if (!form.starts_at) found.starts_at = 'Choose a start time.'
    if (!Number.isInteger(teams) || teams < 2 || teams > 128) found.max_teams = 'Write a whole number from 2 to 128.'
    if (form.entry_fee.trim() === '' || !Number.isInteger(fee) || fee < 0 || fee > 100000) found.entry_fee = 'Write whole taka, or 0.'
    if (form.prize.trim().length < 2) found.prize = 'Prize needs at least 2 letters.'
    return found
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    const found = check()
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return

    const body = { ...form, game_id: Number(form.game_id), max_teams: Number(form.max_teams), entry_fee: Number(form.entry_fee) }
    setSending(true)
    try {
      if (tournament) await api.put(`/tournaments/${tournament.id}`, body)
      else await api.post('/tournaments', body)
      onSaved(tournament ? 'Tournament saved' : 'Tournament added')
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
    }
  }

  // A game that is hidden now is not in the list, but an old tournament may still use it
  const gameIsHidden = tournament && games.data && !games.data.some((game) => game.id === tournament.game_id)

  return (
    <Modal title={tournament ? 'Edit tournament' : 'Add a tournament'} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-4">
        <Field label="Title" error={errors.title}>
          <input value={form.title} onChange={change('title')} maxLength={80} className={inputStyle} />
        </Field>
        <Field label="Game" error={errors.game_id ?? (games.error || undefined)}>
          <select value={form.game_id} onChange={change('game_id')} className={inputStyle}>
            <option value="">Choose a game</option>
            {gameIsHidden && <option value={tournament.game_id}>{tournament.game_name} (hidden)</option>}
            {games.data?.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
          </select>
        </Field>
        <Field label="Starts" error={errors.starts_at}>
          <input type="datetime-local" value={form.starts_at} onChange={change('starts_at')} className={inputStyle} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Most teams" error={errors.max_teams}>
            <input type="number" min={2} max={128} value={form.max_teams} onChange={change('max_teams')} className={inputStyle} />
          </Field>
          <Field label="Entry fee in taka" error={errors.entry_fee}>
            <input type="number" min={0} value={form.entry_fee} onChange={change('entry_fee')} className={inputStyle} />
          </Field>
        </div>
        <Field label="Prize" error={errors.prize} hint="For example: Winner takes ৳2,000">
          <input value={form.prize} onChange={change('prize')} maxLength={100} className={inputStyle} />
        </Field>
        <Field label="Status">
          <select value={form.status} onChange={change('status')} className={inputStyle}>
            <option value="open">Open, teams can register</option>
            <option value="finished">Finished</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </Field>
        {serverError && <ErrorNote text={serverError} />}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={sending}>{tournament ? 'Save changes' : 'Add tournament'}</Button>
          <Button look="plain" onClick={onClose}>Close without saving</Button>
        </div>
      </form>
    </Modal>
  )
}
