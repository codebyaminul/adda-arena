// FR-06: the admin can add, view, edit and delete games.
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { GameForm } from '../../components/admin/GameForm'
import { Modal } from '../../components/shared/Modal'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { useToast } from '../../components/shared/Toast'
import { api, errorText } from '../../services/api'
import { useData } from '../../services/useData'
import type { Game, Zone } from '../../types'

export const Route = createFileRoute('/admin/games')({ component: Page })

function Page() {
  const { data: games, error, reload } = useData<Game[]>('/games/all') // hidden games too
  const { data: zones, error: zonesError, reload: reloadZones } = useData<Zone[]>('/zones')
  const toast = useToast()

  // Which box is open: a game to edit, 'new' for an empty form, or null for none
  const [editing, setEditing] = useState<Game | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Game | null>(null)
  const [busyId, setBusyId] = useState(0) // the game that is being turned on again

  function saved(game: Game) {
    setEditing(null)
    toast(`${game.name} saved`)
    reload()
  }

  async function showAgain(game: Game) {
    setBusyId(game.id)
    try {
      await api.put(`/games/${game.id}`, { ...game, is_active: true })
      toast(`Players can see ${game.name} again`)
      reload()
    } catch (problem) {
      toast(errorText(problem))
    } finally {
      setBusyId(0)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Games</h1>
        <Button onClick={() => setEditing('new')} disabled={!zones}>Add game</Button>
      </div>

      <div className="mt-8 grid gap-4">
        {error && <ErrorNote text={error} onRetry={reload} />}
        {zonesError && <ErrorNote text={zonesError} onRetry={reloadZones} />}
        {!games && !error && <Loading />}
        {games?.length === 0 && <Empty text="There are no games yet. Press Add game to make the first one." />}
      </div>

      {games && games.length > 0 && (
        <div className="relative overflow-x-auto"> {/* on a phone only the table scrolls sideways */}
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="py-3 pr-4">Game</th>
                <th className="py-3 pr-4">Type</th>
                <th className="py-3 pr-4">Zone</th>
                <th className="py-3 pr-4">Players</th>
                <th className="py-3 pr-4">Stars</th>
                <th className="py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {games.map((game) => (
                <tr key={game.id} className="border-b-2 border-haze">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-4">
                      <img src={game.photo} alt="" loading="lazy" className={`h-14 w-20 shrink-0 rounded-control bg-haze object-cover ${game.is_active ? '' : 'grayscale'}`} />
                      <span className="font-bold">{game.name}</span>
                      {!game.is_active && <Badge status="hidden" />}
                    </div>
                  </td>
                  <td className="py-3 pr-4">{game.genre}</td>
                  <td className="py-3 pr-4 whitespace-nowrap">{game.zone_name}</td>
                  <td className="py-3 pr-4">{game.team_size}</td>
                  <td className="py-3 pr-4">{game.stars === null ? 'None' : game.stars.toFixed(1)}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <Button look="plain" onClick={() => setEditing(game)} disabled={!zones} aria-label={`Edit ${game.name}`}>Edit</Button>
                      {game.is_active ? (
                        <Button look="danger" onClick={() => setDeleting(game)} aria-label={`Delete ${game.name}`}>Delete</Button>
                      ) : (
                        <Button onClick={() => showAgain(game)} disabled={busyId === game.id} aria-label={`Show ${game.name} again`}>Show again</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && zones && (
        <Modal title={editing === 'new' ? 'Add a game' : `Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <GameForm game={editing === 'new' ? null : editing} zones={zones} onSaved={saved} />
        </Modal>
      )}
      {deleting && <DeleteBox game={deleting} onClose={() => setDeleting(null)} onDeleted={reload} />}
    </>
  )
}

// "Are you sure?" before a game is deleted
function DeleteBox({ game, onClose, onDeleted }: { game: Game; onClose: () => void; onDeleted: () => void }) {
  const toast = useToast()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function remove() {
    setSending(true)
    try {
      await api.delete(`/games/${game.id}`)
      toast(`${game.name} is hidden from players`)
      onDeleted()
      onClose()
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title={`Delete ${game.name}?`} onClose={onClose}>
      <p className="mb-6">
        The game is hidden from players, but old reviews, squads and tournaments stay. You can turn it on again in this list.
      </p>
      {error && <div className="mb-6"><ErrorNote text={error} /></div>}
      <div className="flex flex-wrap gap-3">
        <Button look="danger" onClick={remove} disabled={sending}>{sending ? 'Deleting…' : 'Delete game'}</Button>
        <Button look="plain" onClick={onClose}>Keep game</Button>
      </div>
    </Modal>
  )
}
