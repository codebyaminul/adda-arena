// FR-28, FR-29: a player registers a team, and later sees here if the café approved it.
import { Link, useLocation } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { taka } from '../../services/format'
import { useUser } from '../../services/user'
import type { Team, Tournament } from '../../types'
import { Badge } from '../shared/Badge'
import { Button, buttonStyle } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { ErrorNote } from '../shared/Notice'
import { useToast } from '../shared/Toast'

type Props = { tournament: Tournament & { teams: Team[] }; onDone: () => void }

export function RegisterTeam({ tournament, onDone }: Props) {
  const { user } = useUser()
  const myTeam = tournament.teams.find((team) => team.captain_id === user?.id)
  if (myTeam) return <MyTeam team={myTeam} fee={tournament.entry_fee} />

  // "2027-01-08 16:00:00" needs a T in the middle so that JavaScript can read it
  const hasStarted = new Date(tournament.starts_at.replace(' ', 'T')) <= new Date()
  if (tournament.status !== 'open') return <p className="text-xl font-bold">This tournament is {tournament.status}.</p>
  if (hasStarted) return <p className="text-xl font-bold">This tournament has started. Teams cannot register any more.</p>
  if (tournament.team_count >= tournament.max_teams) return <p className="text-xl font-bold">All {tournament.max_teams} places are taken.</p>
  return <Form tournament={tournament} onDone={onDone} />
}

function MyTeam({ team, fee }: { team: Team; fee: number }) {
  return (
    <>
      <h2>Your team</h2>
      <p className="mt-3 mb-3 flex flex-wrap items-center gap-3 text-xl font-bold wrap-anywhere">{team.team_name} <Badge status={team.status} /></p>
      {team.status === 'pending' && <p>The café checks your team soon.</p>}
      {team.status === 'approved' && <p>Your team is in. See you at the start.</p>}
      {team.status === 'rejected' && <p>The café did not accept this team. Ask at the desk if you want to know why.</p>}
      {team.status !== 'rejected' && fee > 0 && (
        <p className="mt-1 font-semibold">{team.fee_paid ? `Entry fee ${taka(fee)} is paid.` : `Pay the entry fee of ${taka(fee)} at the café desk.`}</p>
      )}
    </>
  )
}

function Form({ tournament, onDone }: Props) {
  const { user } = useUser()
  const toast = useToast()
  const here = useLocation({ select: (location) => location.href })
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  async function register(event: FormEvent) {
    event.preventDefault()
    const problem = name.trim().length < 2 ? 'Team name needs at least 2 letters.' : ''
    setError(problem)
    setServerError('')
    if (problem) return

    setSending(true)
    try {
      await api.post(`/tournaments/${tournament.id}/teams`, { team_name: name })
      toast('Team registered')
      onDone()
    } catch (problem) {
      setServerError(errorText(problem))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <h2>Register your team</h2>
      <p className="mt-3 mb-5">
        One player registers for the whole team and becomes the captain.
        {tournament.entry_fee > 0 && ` Pay the entry fee of ${taka(tournament.entry_fee)} at the café desk.`}
      </p>
      {!user && <Link to="/login" search={{ next: here }} className={buttonStyle()}>Log in to register a team</Link>}
      {user && user.role !== 'player' && <p className="font-semibold">Only player accounts can register a team.</p>}
      {user?.role === 'player' && (
        <form onSubmit={register} noValidate className="space-y-4">
          <Field label="Team name" error={error}>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={inputStyle} />
          </Field>
          {serverError && <ErrorNote text={serverError} />}
          <Button type="submit" disabled={sending}>{sending ? 'Registering…' : 'Register team'}</Button>
        </form>
      )}
    </>
  )
}
