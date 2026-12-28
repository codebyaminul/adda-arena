// Home page: tournaments that are still to come. If there are none, this part is not shown.
import { Link } from '@tanstack/react-router'
import { niceDateTime, taka, today } from '../../services/format'
import { useData } from '../../services/useData'
import type { Tournament } from '../../types'

export function HomeTournaments() {
  const { data: tournaments } = useData<Tournament[]>('/tournaments')

  // Dates are text like "2027-01-08 16:00:00", so they can be compared and sorted as text
  const coming = (tournaments ?? [])
    .filter((t) => t.status === 'open' && t.starts_at.slice(0, 10) >= today())
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    .slice(0, 4)

  if (coming.length === 0) return null

  return (
    <section className="page-x py-[clamp(56px,8vw,112px)]">
      <h2 className="text-[clamp(32px,3.6vw,54px)]">Coming tournaments</h2>
      <ul className="mt-8">
        {coming.map((t) => (
          <li key={t.id} className="grid items-baseline gap-x-8 gap-y-1 border-t-2 border-ink py-5 md:grid-cols-[230px_minmax(0,1fr)_minmax(0,1fr)]">
            <time dateTime={t.starts_at.replace(' ', 'T')} className="text-[25px] font-bold [font-stretch:88%]">{niceDateTime(t.starts_at)}</time>
            <h3 className="text-[25px]">
              <Link to="/tournaments/$tournamentId" params={{ tournamentId: String(t.id) }} className="inline-block py-1 underline-offset-4 hover:underline">
                {t.title}
              </Link>
            </h3>
            <p>
              {t.game_name}, {t.team_count} of {t.max_teams} places taken.{' '}
              {t.entry_fee > 0 ? `Entry ${taka(t.entry_fee)}` : 'Free entry'}. {t.prize}.
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
