// FR-06: the form to add or edit a game. The admin games page shows it inside a Modal.
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { gamePhotos } from '../../services/games'
import type { Game, Zone } from '../../types'
import { Button } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { ErrorNote } from '../shared/Notice'

type Props = {
  game: Game | null // null means a new game
  zones: Zone[]
  onSaved: (game: Game) => void
}

// "/photos/pc-room.jpg" becomes "pc room"
const photoName = (address: string) => address.replace('/photos/', '').replace('.jpg', '').replace('-', ' ')

const noErrors = { name: '', genre: '', team_size: '', photo: '', description: '' }

export function GameForm({ game, zones, onSaved }: Props) {
  const [form, setForm] = useState({
    name: game?.name ?? '',
    genre: game?.genre ?? '',
    zone_id: game?.zone_id ?? zones[0].id,
    team_size: String(game?.team_size ?? 4), // an input always gives text
    photo: game?.photo ?? gamePhotos[0],
    description: game?.description ?? '',
    is_active: game?.is_active ?? true,
  })
  const [ownAddress, setOwnAddress] = useState(!gamePhotos.includes(form.photo)) // true = the photo is on another site
  const [errors, setErrors] = useState(noErrors)
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  // FR-03: the server checks the same rules again
  function check() {
    const players = Number(form.team_size)
    return {
      name: form.name.trim().length >= 2 ? '' : 'Name needs at least 2 letters.',
      genre: form.genre.trim().length >= 2 ? '' : 'Type needs at least 2 letters.',
      team_size: Number.isInteger(players) && players >= 2 && players <= 10 ? '' : 'Players must be from 2 to 10.',
      photo: !ownAddress || form.photo.startsWith('https://') ? '' : 'The address must start with https://',
      description: form.description.trim().length >= 10 ? '' : 'Description needs at least 10 letters.',
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault()
    const found = check()
    setErrors(found)
    if (Object.values(found).some((message) => message !== '')) return

    setSending(true)
    setServerError('')
    try {
      const body = { ...form, team_size: Number(form.team_size) }
      const saved = game ? await api.put<Game>(`/games/${game.id}`, body) : await api.post<Game>('/games', body)
      onSaved(saved)
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
    }
  }

  function choosePhoto(value: string) {
    const isOther = value === 'other'
    setOwnAddress(isOther)
    setForm({ ...form, photo: isOther ? '' : value })
  }

  return (
    <form onSubmit={send} noValidate className="grid gap-5">
      <Field label="Name" error={errors.name}>
        <input value={form.name} maxLength={80} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputStyle} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Type of game" error={errors.genre} hint="For example Shooter">
          <input value={form.genre} maxLength={40} onChange={(event) => setForm({ ...form, genre: event.target.value })} className={inputStyle} />
        </Field>
        <Field label="Players in one squad or match" error={errors.team_size}>
          <input type="number" min={2} max={10} value={form.team_size} onChange={(event) => setForm({ ...form, team_size: event.target.value })} className={inputStyle} />
        </Field>
      </div>

      <Field label="Zone">
        <select value={form.zone_id} onChange={(event) => setForm({ ...form, zone_id: Number(event.target.value) })} className={inputStyle}>
          {zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
        </select>
      </Field>

      <div className="grid items-start gap-5 sm:grid-cols-2">
        <div className="grid gap-5">
          <Field label="Photo">
            <select value={ownAddress ? 'other' : form.photo} onChange={(event) => choosePhoto(event.target.value)} className={inputStyle}>
              {gamePhotos.map((photo) => <option key={photo} value={photo}>{photoName(photo)}</option>)}
              <option value="other">Image from another site</option>
            </select>
          </Field>
          {ownAddress && (
            <Field label="Image address" error={errors.photo}>
              <input type="url" placeholder="https://" maxLength={200} value={form.photo} onChange={(event) => setForm({ ...form, photo: event.target.value.trim() })} className={inputStyle} />
            </Field>
          )}
        </div>
        {form.photo && <img src={form.photo} alt="Preview of the photo" className="aspect-[3/2] w-full rounded-panel bg-haze object-cover" />}
      </div>

      <Field label="Description" error={errors.description}>
        <textarea rows={3} maxLength={500} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={inputStyle} />
      </Field>

      <label className="flex min-h-11 items-center gap-3 font-bold">
        <input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} className="size-6 accent-ink" />
        Players can see this game
      </label>

      {serverError && <ErrorNote text={serverError} />}
      <Button type="submit" disabled={sending}>{sending ? 'Saving…' : game ? 'Save changes' : 'Add game'}</Button>
    </form>
  )
}
