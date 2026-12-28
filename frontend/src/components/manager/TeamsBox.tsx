// FR-28: the box where the manager approves or rejects teams and marks the entry fee as paid.
import { useState } from 'react'
import { api, errorText } from '../../services/api'
import { taka } from '../../services/format'
import { useData } from '../../services/useData'
import type { Team, Tournament } from '../../types'
import { Badge } from '../shared/Badge'
import { Button } from '../shared/Button'
import { Modal } from '../shared/Modal'
import { Empty, ErrorNote, Loading } from '../shared/Notice'

export function TeamsBox({ tournament, onClose }: { tournament: Tournament; onClose: () => void }) {
  const { data, error, reload } = useData<Tournament & { teams: Team[] }>(`/tournaments/${tournament.id}`)
  const [saveError, setSaveError] = useState('')
  const [sending, setSending] = useState(false)

  // Example: change(team, { status: 'approved' }) keeps the fee as it was
  async function change(team: Team, part: Partial<Pick<Team, 'status' | 'fee_paid'>>) {
    setSending(true)
    setSaveError('')
    try {
      await api.put(`/tournaments/teams/${team.id}`, { status: team.status, fee_paid: team.fee_paid, ...part })
    } catch (problem) {
      setSaveError(errorText(problem))
    }
    setSending(false)
    reload()
  }

  return (
    <Modal title={`Teams in ${tournament.title}`} onClose={onClose}>
      {data && <p className="mb-4">{data.team_count} of {data.max_teams} places taken. Rejected teams do not take a place.</p>}
      {saveError && <div className="mb-4"><ErrorNote text={saveError} /></div>}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data?.teams.length === 0 && <Empty text="No team has registered yet. Teams appear here when a player registers one." />}

      <ul>
        {data?.teams.map((team) => (
          <li key={team.id} className="border-t-2 border-haze py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xl font-bold wrap-anywhere">{team.team_name}</span>
              <Badge status={team.status} />
            </div>
            <p className="text-dusk">Captain {team.captain}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {team.status !== 'approved' && (
                <Button disabled={sending} onClick={() => change(team, { status: 'approved' })} aria-label={`Approve ${team.team_name}`}>Approve</Button>
              )}
              {team.status !== 'rejected' && (
                <Button look="danger" disabled={sending} onClick={() => change(team, { status: 'rejected' })} aria-label={`Reject ${team.team_name}`}>Reject</Button>
              )}
              {tournament.entry_fee > 0 && (
                <label className="flex min-h-12 cursor-pointer items-center gap-2 px-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={team.fee_paid}
                    disabled={sending}
                    onChange={(e) => change(team, { fee_paid: e.target.checked })}
                    className="size-6 accent-ink"
                  />
                  {taka(tournament.entry_fee)} paid at the desk
                </label>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
