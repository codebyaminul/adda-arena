// FR-24: the squad finder, and under it the squads I am in.
import { createFileRoute, Link } from '@tanstack/react-router'
import { Badge } from '../../components/shared/Badge'
import { FindSquad } from '../../components/squads/FindSquad'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { dayName, slotTime } from '../../services/format'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { Squad } from '../../types'

export const Route = createFileRoute('/squads/')({
  // /squads?game=2 opens the page with that game already chosen
  validateSearch: (search: Record<string, unknown>): { game?: number } => ({ game: Number(search.game) || undefined }),
  component: Page,
})

function Page() {
  const { game } = Route.useSearch()
  const { user } = useUser()
  return (
    <>
      {/* key: a new game in the address starts the form again with that game */}
      <FindSquad key={game} firstGame={game} />
      {user?.role === 'player' && <MySquads />}
    </>
  )
}

function MySquads() {
  const { data: squads, error, loading, reload } = useData<Squad[]>('/squads')
  return (
    <section className="page-x py-8">
      <h2 className="mb-5">My squads</h2>
      {loading && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {squads?.length === 0 && <Empty text="You are not in a squad yet. Pick a game, a day and a time above." />}
      {squads && squads.length > 0 && (
        <ul className="border-t-2 border-ink">
          {squads.map((squad) => (
            <li key={squad.id} className="border-b-2 border-haze">
              <Link
                to="/squads/$squadId"
                params={{ squadId: String(squad.id) }}
                className="grid items-center gap-x-8 gap-y-1 py-4 hover:bg-haze sm:grid-cols-[1.2fr_1.2fr_1fr_auto]"
              >
                <span className="text-xl font-bold underline underline-offset-4">{squad.game_name}</span>
                <span>{dayName(squad.play_date)}, {slotTime(squad)}</span>
                <span>{squad.members.length} of {squad.team_size} players</span>
                <span><Badge status={squad.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
