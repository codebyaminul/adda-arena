// FR-27, FR-28: one tournament with its approved teams and the form to register.
import { createFileRoute, Link } from '@tanstack/react-router'
import { Badge } from '../../components/shared/Badge'
import { buttonStyle } from '../../components/shared/Button'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { RegisterTeam } from '../../components/tournaments/RegisterTeam'
import { niceDateTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import type { Team, Tournament } from '../../types'

export const Route = createFileRoute('/tournaments/$tournamentId')({ component: Page })

function Page() {
  const { tournamentId } = Route.useParams()
  const { data: tournament, error, reload } = useData<Tournament & { teams: Team[] }>(`/tournaments/${tournamentId}`)

  if (!tournament) {
    return <div className="page-x py-12">{error ? <ErrorNote text={error} onRetry={reload} /> : <Loading />}</div>
  }

  const approved = tournament.teams.filter((team) => team.status === 'approved')
  const facts = [
    ['Starts', niceDateTime(tournament.starts_at)],
    ['Game', tournament.game_name],
    ['Entry fee', tournament.entry_fee === 0 ? 'Free' : `${taka(tournament.entry_fee)} for each team, paid at the café desk`],
    ['Prize', tournament.prize],
    ['Places', `${tournament.team_count} of ${tournament.max_teams} taken`],
  ]

  return (
    <div className="page-x py-12">
      <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-2">
        <h1 className="wrap-anywhere">{tournament.title}</h1>
        <Badge status={tournament.status} />
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[6fr_5fr] lg:gap-16">
        <dl className="border-t-2 border-ink">
          {facts.map(([name, value]) => (
            <div key={name} className="grid gap-x-6 border-b-2 border-haze py-3 sm:grid-cols-[140px_1fr]">
              <dt className="text-dusk">{name}</dt>
              <dd className="font-bold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        <section className="rounded-panel bg-haze p-6">
          <RegisterTeam tournament={tournament} onDone={reload} />
        </section>
      </div>

      <section className="mt-14">
        <h2 className="mb-5">Approved teams</h2>
        {approved.length === 0 && <Empty text={tournament.status === 'open' ? 'No team is approved yet. Yours can be the first.' : 'No team was approved.'} />}
        <ol className="grid gap-x-16 sm:grid-cols-2">
          {approved.map((team) => (
            <li key={team.id} className="border-t-2 border-haze py-3 wrap-anywhere">
              <span className="text-xl font-bold">{team.team_name}</span>
              <span className="block text-dusk">Captain {team.captain}</span>
            </li>
          ))}
        </ol>
      </section>

      <Link to="/tournaments" className={`mt-10 ${buttonStyle('plain')}`}>All tournaments</Link>
    </div>
  )
}
