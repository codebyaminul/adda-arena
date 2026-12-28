// Home page: a short list of the games, with a save button (FR-04, FR-05).
import { Link } from '@tanstack/react-router'
import { teamText } from '../../services/games'
import { useWishlist } from '../../services/useWishlist'
import type { Game } from '../../types'
import { buttonStyle } from '../shared/Button'
import { ErrorNote, Loading } from '../shared/Notice'
import { SaveButton } from '../games/SaveButton'

type Props = { games: Game[] | null; error: string; onRetry: () => void }

export function HomeGames({ games, error, onRetry }: Props) {
  const { isSaved, toggle, canSave } = useWishlist()

  return (
    <section className="grid bg-haze lg:grid-cols-2">
      <img
        src="/photos/football.jpg"
        alt="Two people holding controllers in front of a football game"
        loading="lazy"
        className="h-[260px] w-full object-cover sm:h-[340px] lg:h-full"
      />
      <div className="px-[clamp(16px,5vw,80px)] py-[clamp(48px,6vw,88px)]">
        <h2 className="text-[clamp(32px,3.6vw,54px)]">Games ready to play</h2>
        {error && <div className="mt-6"><ErrorNote text={error} onRetry={onRetry} /></div>}
        {!games && !error && <Loading />}

        <ul className="mt-6">
          {games?.slice(0, 6).map((game) => (
            <li key={game.id} className="flex items-center justify-between gap-4 border-t-2 border-white py-3 first:border-0">
              <div>
                <h3 className="text-[25px] [font-stretch:88%]">
                  <Link to="/games/$gameId" params={{ gameId: String(game.id) }} className="inline-block py-1 underline-offset-4 hover:underline">
                    {game.name}
                  </Link>
                </h3>
                <p className="text-dusk">{game.genre}, {teamText(game.team_size)}, {game.zone_name}</p>
              </div>
              {canSave && <SaveButton name={game.name} saved={isSaved(game.id)} onToggle={() => toggle(game)} />}
            </li>
          ))}
        </ul>
        <Link to="/games" className={`${buttonStyle()} mt-6`}>See all games</Link>
      </div>
    </section>
  )
}
