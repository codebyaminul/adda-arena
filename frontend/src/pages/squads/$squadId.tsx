// FR-25: one squad with its players and chat. Only its members and the café can open it.
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { Badge } from '../../components/shared/Badge'
import { Button, buttonStyle } from '../../components/shared/Button'
import { Chairs } from '../../components/squads/Chairs'
import { Modal } from '../../components/shared/Modal'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { ErrorNote, Loading } from '../../components/shared/Notice'
import { SquadChat } from '../../components/squads/SquadChat'
import { useToast } from '../../components/shared/Toast'
import { api, errorText } from '../../services/api'
import { dayName, slotTime, today } from '../../services/format'
import { useRepeat } from '../../services/useRepeat'
import { useUser } from '../../services/user'
import type { Squad } from '../../types'

export const Route = createFileRoute('/squads/$squadId')({ component: Page })

function Page() {
  const { squadId } = Route.useParams()
  return (
    <NeedLogin>
      {/* key: another squad number starts with a fresh page */}
      <SquadPage key={squadId} squadId={squadId} />
    </NeedLogin>
  )
}

function SquadPage({ squadId }: { squadId: string }) {
  const { user } = useUser()
  const [squad, setSquad] = useState<Squad | null>(null)
  const [error, setError] = useState('')
  const [leaving, setLeaving] = useState(false) // is the "are you sure?" box open

  const load = useCallback(async () => {
    try {
      setSquad(await api.get<Squad>(`/squads/${squadId}`))
      setError('')
    } catch (problem) {
      setError(errorText(problem))
    }
  }, [squadId])

  useRepeat(load, 6) // a chair fills by itself when somebody joins

  if (!squad) {
    return <div className="page-x py-12">{error ? <ErrorNote text={error} onRetry={load} /> : <Loading />}</div>
  }

  const isMember = squad.members.some((member) => member.id === user?.id)
  const missing = squad.team_size - squad.members.length

  return (
    <div className="page-x py-12">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h1>{squad.game_name} squad</h1>
        <Badge status={squad.status} />
      </div>
      <p className="mt-2 mb-8 text-xl">{dayName(squad.play_date)}, {slotTime(squad)}</p>

      <div className="grid gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
        <div>
          <Chairs size={squad.team_size} members={squad.members} myId={user?.id} />
          <p className="mt-4">
            {squad.status === 'closed' && 'This squad is closed. Nobody can join or write any more.'}
            {squad.status === 'full' && 'Your squad is complete. Use the chat to plan the game.'}
            {squad.status === 'open' && missing === 1 && 'One chair is still open. A player who picks the same game and time joins you.'}
            {squad.status === 'open' && missing > 1 && `${missing} chairs are still open. Players who pick the same game and time join you.`}
          </p>

          {isMember && squad.status !== 'closed' && squad.play_date >= today() && (
            <div className="mt-8 rounded-panel bg-ink p-6 text-white">
              <h2>Book your own seat</h2>
              <p className="mt-2 mb-5">
                Joining a squad does not book a seat. Every player books and pays for their own, so do it before the seats are gone.
              </p>
              <Link
                to="/book"
                search={{ date: squad.play_date, slot: squad.slot_id }}
                className="inline-flex min-h-12 items-center rounded-control bg-brand px-5 font-bold text-ink hover:bg-white focus-visible:outline-white"
              >
                Book a seat for this time
              </Link>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {isMember && <Button look="danger" onClick={() => setLeaving(true)}>Leave squad</Button>}
            {isMember
              ? <Link to="/squads" className={buttonStyle('plain')}>All my squads</Link>
              : <Link to="/manager/squads" className={buttonStyle('plain')}>Back to all squads</Link>}
          </div>
        </div>

        <SquadChat squadId={squad.id} myId={user?.id ?? 0} canWrite={isMember && squad.status !== 'closed'} />
      </div>

      {leaving && <LeaveBox squad={squad} onClose={() => setLeaving(false)} />}
    </div>
  )
}

function LeaveBox({ squad, onClose }: { squad: Squad; onClose: () => void }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function leave() {
    setSending(true)
    try {
      await api.post(`/squads/${squad.id}/leave`)
      toast('You left the squad')
      await navigate({ to: '/squads' })
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title="Leave this squad?" onClose={onClose}>
      <p className="mb-5">Your chair opens for another player and you cannot read the chat any more. A seat you booked stays booked.</p>
      {error && <div className="mb-4"><ErrorNote text={error} /></div>}
      <div className="flex flex-wrap gap-3">
        <Button look="danger" onClick={leave} disabled={sending}>Leave squad</Button>
        <Button look="plain" onClick={onClose}>Stay</Button>
      </div>
    </Modal>
  )
}
