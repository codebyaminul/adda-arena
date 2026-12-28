// One game in a list: photo, name, stars, price and the save button.
// Used on the games page and on the saved games page.
import { Link } from '@tanstack/react-router'
import { taka } from '../../services/format'
import { teamText } from '../../services/games'
import type { Game } from '../../types'
import { SaveButton } from './SaveButton'
import { AverageStars } from './Stars'

type Props = {
  game: Game
  price?: number // the lowest price of its zone
  saved: boolean
  onToggle?: () => Promise<void> // leave it out to hide the save button
}

export function GameRow({ game, price, saved, onToggle }: Props) {
  return (
    <li className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 gap-y-3 border-t-2 border-haze py-5 md:grid-cols-[240px_minmax(0,1fr)_auto] md:items-center md:gap-x-8">
      <img src={game.photo} alt="" loading="lazy" className="aspect-square w-full rounded-panel bg-haze object-cover md:aspect-[16/10]" />

      <div>
        <h2 className="text-[24px] md:text-[28px]">
          <Link to="/games/$gameId" params={{ gameId: String(game.id) }} className="inline-block py-1 underline-offset-4 hover:underline">
            {game.name}
          </Link>
        </h2>
        <p className="text-dusk">{game.genre}, {teamText(game.team_size)}</p>
        <p className="mt-2 hidden max-w-[60ch] md:block">{game.description}</p>
        <p className="mt-1 md:mt-2"><AverageStars stars={game.stars} count={game.review_count} /></p>
      </div>

      {/* On a phone this part goes under the photo, over the full width */}
      <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-1 md:w-44 md:flex-col md:items-end">
        <p className="md:text-right">
          <span className="block text-base text-dusk">{game.zone_name}</span>
          {price !== undefined && <>from <b className="text-xl">{taka(price)}</b></>}
        </p>
        {onToggle && <SaveButton name={game.name} saved={saved} onToggle={onToggle} />}
      </div>
    </li>
  )
}
