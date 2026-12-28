// FR-26: the café sees every squad and can close one.
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '../../components/shared/Badge'
import { Button, buttonStyle } from '../../components/shared/Button'
import { Field, inputStyle } from '../../components/shared/Field'
import { Modal } from '../../components/shared/Modal'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { useToast } from '../../components/shared/Toast'
import { api, errorText } from '../../services/api'
import { dayName, slotTime } from '../../services/format'
import { useData } from '../../services/useData'
import type { Squad } from '../../types'

export const Route = createFileRoute('/manager/squads')({ component: Page })

type Filter = 'all' | Squad['status']

function Page() {
  const { data: squads, error, loading, reload } = useData<Squad[]>('/squads')
  const [filter, setFilter] = useState<Filter>('all')
  const [closing, setClosing] = useState<Squad | null>(null) // the squad in the "are you sure?" box

  const shown = squads?.filter((squad) => filter === 'all' || squad.status === filter)

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1>Squads</h1>
        <div className="w-44">
          <Field label="Show">
            <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className={inputStyle}>
              <option value="all">All squads</option>
              <option value="open">Open</option>
              <option value="full">Full</option>
              <option value="closed">Closed</option>
            </select>
          </Field>
        </div>
      </div>

      {loading && !squads && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {shown?.length === 0 && (
        <Empty text={filter === 'all' ? 'No squads yet. They appear here when players use the squad finder.' : `No ${filter} squads. Choose "All squads" to see the others.`} />
      )}

      {shown && shown.length > 0 && (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="py-3 pr-4">Game</th>
                <th className="py-3 pr-4">Day and time</th>
                <th className="py-3 pr-4">Players</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((squad) => (
                <tr key={squad.id} className="border-b-2 border-haze align-middle">
                  <td className="py-3 pr-4 font-bold">{squad.game_name}</td>
                  <td className="py-3 pr-4 whitespace-nowrap">{dayName(squad.play_date)}, {slotTime(squad)}</td>
                  <td className="py-3 pr-4">
                    {squad.members.length} of {squad.team_size}
                    <span className="block text-base text-dusk">{squad.members.map((member) => member.name).join(', ') || 'Everybody left'}</span>
                  </td>
                  <td className="py-3 pr-4"><Badge status={squad.status} /></td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to="/squads/$squadId"
                        params={{ squadId: String(squad.id) }}
                        aria-label={`Read chat of ${squad.game_name} squad, ${dayName(squad.play_date)}`}
                        className={`${buttonStyle('plain')} whitespace-nowrap`}
                      >
                        Read chat
                      </Link>
                      {squad.status !== 'closed' && <Button look="danger" onClick={() => setClosing(squad)}>Close</Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {closing && <CloseBox squad={closing} onClose={() => setClosing(null)} onDone={reload} />}
    </>
  )
}

function CloseBox({ squad, onClose, onDone }: { squad: Squad; onClose: () => void; onDone: () => void }) {
  const toast = useToast()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function closeSquad() {
    setSending(true)
    try {
      await api.post(`/squads/${squad.id}/close`)
      toast('Squad closed')
      onDone()
      onClose()
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title="Close this squad?" onClose={onClose}>
      <p className="mb-5">
        {squad.game_name}, {dayName(squad.play_date)}, {slotTime(squad)}. Nobody can join or write in it after this, and it cannot be opened again.
      </p>
      {error && <div className="mb-4"><ErrorNote text={error} /></div>}
      <div className="flex flex-wrap gap-3">
        <Button look="danger" onClick={closeSquad} disabled={sending}>Close squad</Button>
        <Button look="plain" onClick={onClose}>Keep it open</Button>
      </div>
    </Modal>
  )
}
