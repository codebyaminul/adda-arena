// Home page: the squad part. The chairs only show how many players the game needs.
// The real matching happens on the squads page (FR-24).
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import type { Game } from '../../types'
import { buttonStyle } from '../shared/Button'
import { inputStyle } from '../shared/Field'

export function HomeSquad({ games }: { games: Game[] | null }) {
  const [gameId, setGameId] = useState(2) // start with PUBG, the game with id 2

  // If that game was hidden by the admin, use the first game of the list
  const game = games?.find((g) => g.id === gameId) ?? games?.[0]
  const teamSize = game?.team_size ?? 4
  const missing = teamSize - 1 // everyone except you

  return (
    <section className="page-x grid items-center gap-x-[clamp(32px,5vw,80px)] gap-y-10 py-[clamp(56px,8vw,120px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <h2 className="text-[clamp(32px,3.6vw,54px)]">Coming alone? We'll find your squad</h2>
        <p className="mt-5 mb-8 max-w-[46ch]">
          Choose a game. We match you with random players who want the same game, and you can chat before you meet.
        </p>

        <label htmlFor="squad-game" className="mb-1 block font-bold">Game</label>
        <div className="flex flex-wrap gap-2.5">
          <div className="grow basis-[200px]">
            <select id="squad-game" value={game?.id ?? ''} disabled={!game} onChange={(event) => setGameId(Number(event.target.value))} className={inputStyle}>
              {games?.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <Link to="/squads" search={{ game: game?.id }} className={buttonStyle()}>
            {missing === 1 ? 'Find an opponent' : `Find ${missing} players`}
          </Link>
        </div>
      </div>

      <div>
        <img src="/photos/squad.jpg" alt="Players sitting in a row at PCs under red neon light" loading="lazy" className="aspect-video w-full rounded-panel object-cover" />

        {/* The chairs sit over the bottom edge of the photo */}
        <ul aria-label={`Seats in this squad: you and ${missing} more`} className="relative mx-2.5 -mt-9 flex gap-1.5 sm:mx-5 sm:-mt-11 sm:gap-2.5">
          {Array.from({ length: teamSize }, (_, number) => (
            <li
              key={number}
              className={`grid h-[72px] flex-1 place-items-center rounded-t-[14px] rounded-b-control border-2 font-bold sm:h-[88px] ${
                number === 0 ? 'border-brand bg-brand text-xl' : 'border-dashed border-dusk bg-white text-dusk'
              }`}
            >
              {number === 0 ? 'You' : 'Open'}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
