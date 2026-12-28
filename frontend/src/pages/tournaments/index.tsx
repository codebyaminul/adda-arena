// FR-27: everybody can see the open and the finished tournaments. Cancelled ones are not shown.
import { createFileRoute, Link } from '@tanstack/react-router'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { niceDateTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import type { Tournament } from '../../types'

export const Route = createFileRoute('/tournaments/')({ component: Page })

function Page() {
  const { data: tournaments, error, loading, reload } = useData<Tournament[]>('/tournaments')
  // The server sends the latest first. For open ones the next to start is more useful at the top.
  const open = tournaments?.filter((t) => t.status === 'open').reverse()
  const finished = tournaments?.filter((t) => t.status === 'finished')

  return (
    <>
      <div className="page-x grid items-center gap-8 bg-haze py-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <h1>Tournaments</h1>
          <p className="mt-4 max-w-[46ch]">Register your team here and pay the entry fee at the café desk. The café then approves your team.</p>
        </div>
        <img src="/photos/tournament.jpg" alt="Players side by side at a gaming tournament" className="h-[220px] w-full rounded-panel object-cover sm:h-[300px]" />
      </div>

      <div className="page-x py-12">
        {loading && <Loading />}
        {error && <ErrorNote text={error} onRetry={reload} />}

        {open && (
          <section>
            <h2 className="mb-5">Open tournaments</h2>
            {open.length === 0 ? <Empty text="No tournament is open now. Come back later, or find a squad to play with today." /> : <List tournaments={open} />}
          </section>
        )}
        {finished && finished.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5">Finished</h2>
            <List tournaments={finished} />
          </section>
        )}
      </div>
    </>
  )
}

function List({ tournaments }: { tournaments: Tournament[] }) {
  return (
    <ul>
      {tournaments.map((t) => (
        <li key={t.id} className="border-t-2 border-ink">
          <Link
            to="/tournaments/$tournamentId"
            params={{ tournamentId: String(t.id) }}
            className="grid items-baseline gap-x-8 gap-y-1 py-5 hover:bg-haze md:grid-cols-[230px_1.2fr_1fr]"
          >
            <span className="text-xl font-bold">{niceDateTime(t.starts_at)}</span>
            <span>
              <span className="block text-2xl leading-tight font-bold underline underline-offset-4">{t.title}</span>
              {t.game_name}
            </span>
            <span>
              Entry {taka(t.entry_fee)}. {t.prize}.
              <span className="block text-dusk">
                {t.status === 'finished' ? `${t.team_count} ${t.team_count === 1 ? 'team' : 'teams'} played` : t.team_count >= t.max_teams ? 'All places are taken' : `${t.max_teams - t.team_count} of ${t.max_teams} places left`}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
