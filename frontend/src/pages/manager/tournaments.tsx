// FR-27, FR-28: the manager adds, edits and deletes tournaments, and opens the list of teams.
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Modal } from '../../components/shared/Modal'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { TeamsBox } from '../../components/manager/TeamsBox'
import { useToast } from '../../components/shared/Toast'
import { TournamentForm } from '../../components/manager/TournamentForm'
import { api, errorText } from '../../services/api'
import { niceDateTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import type { Tournament } from '../../types'

export const Route = createFileRoute('/manager/tournaments')({ component: Page })

// Which box is open, and for which tournament. null = no box.
type OpenBox = { name: 'form' | 'teams' | 'delete'; tournament: Tournament | null } | null

function Page() {
  const { data: tournaments, error, loading, reload } = useData<Tournament[]>('/tournaments')
  const [box, setBox] = useState<OpenBox>(null)
  const toast = useToast()

  // Every box ends here after a change: close it, say what happened, load the list again
  function done(message: string) {
    setBox(null)
    toast(message)
    reload()
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1>Tournaments</h1>
        <Button onClick={() => setBox({ name: 'form', tournament: null })}>Add tournament</Button>
      </div>

      {loading && !tournaments && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {tournaments?.length === 0 && <Empty text="No tournaments yet. Add the first one with the button above." />}

      {tournaments && tournaments.length > 0 && (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="py-3 pr-4">Tournament</th>
                <th className="py-3 pr-4">Starts</th>
                <th className="py-3 pr-4">Teams</th>
                <th className="py-3 pr-4">Entry fee</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {tournaments.map((t) => (
                <tr key={t.id} className="border-b-2 border-haze">
                  <td className="py-3 pr-4"><span className="font-bold wrap-anywhere">{t.title}</span><span className="block text-base text-dusk">{t.game_name}</span></td>
                  <td className="py-3 pr-4 whitespace-nowrap">{niceDateTime(t.starts_at)}</td>
                  <td className="py-3 pr-4 whitespace-nowrap">{t.team_count} of {t.max_teams}</td>
                  <td className="py-3 pr-4">{taka(t.entry_fee)}</td>
                  <td className="py-3 pr-4"><Badge status={t.status} /></td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <Button look="plain" onClick={() => setBox({ name: 'teams', tournament: t })} aria-label={`Teams in ${t.title}`}>Teams</Button>
                      <Button look="plain" onClick={() => setBox({ name: 'form', tournament: t })} aria-label={`Edit ${t.title}`}>Edit</Button>
                      <Button look="danger" onClick={() => setBox({ name: 'delete', tournament: t })} aria-label={`Delete ${t.title}`}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {box?.name === 'form' && <TournamentForm tournament={box.tournament} onClose={() => setBox(null)} onSaved={done} />}
      {box?.name === 'teams' && box.tournament && (
        <TeamsBox
          tournament={box.tournament}
          onClose={() => {
            setBox(null)
            reload() // the number of teams may have changed
          }}
        />
      )}
      {box?.name === 'delete' && box.tournament && <DeleteBox tournament={box.tournament} onClose={() => setBox(null)} onDeleted={done} />}
    </>
  )
}

function DeleteBox({ tournament, onClose, onDeleted }: { tournament: Tournament; onClose: () => void; onDeleted: (message: string) => void }) {
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function remove() {
    setSending(true)
    try {
      await api.delete(`/tournaments/${tournament.id}`)
      onDeleted('Tournament deleted')
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title="Delete this tournament?" onClose={onClose}>
      <p className="mb-5 wrap-anywhere">{tournament.title}, {niceDateTime(tournament.starts_at)}. You cannot undo this.</p>
      {error && <div className="mb-4"><ErrorNote text={error} /></div>}
      <div className="flex flex-wrap gap-3">
        <Button look="danger" onClick={remove} disabled={sending}>Delete tournament</Button>
        <Button look="plain" onClick={onClose}>Keep it</Button>
      </div>
    </Modal>
  )
}
