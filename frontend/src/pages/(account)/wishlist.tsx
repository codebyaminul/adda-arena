// FR-05: the games a player has saved.
import { createFileRoute, Link } from '@tanstack/react-router'
import { buttonStyle } from '../../components/shared/Button'
import { GameRow } from '../../components/games/GameRow'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { lowestPrice } from '../../services/games'
import { useData } from '../../services/useData'
import { useWishlist } from '../../services/useWishlist'
import type { Zone } from '../../types'

export const Route = createFileRoute('/(account)/wishlist')({ component: Page })

function Page() {
  return (
    <NeedLogin roles={['player']}>
      <SavedGames />
    </NeedLogin>
  )
}

function SavedGames() {
  const { games, error, reload, toggle } = useWishlist()
  const { data: zones } = useData<Zone[]>('/zones')

  return (
    <div className="page-x py-12 md:py-16">
      <h1 className="mb-8">Saved games</h1>
      {error && <ErrorNote text={error} onRetry={reload} />}
      {!games && !error && <Loading />}
      {games?.length === 0 && (
        <Empty text="You have no saved games. Press Save next to a game to keep it here.">
          <Link to="/games" className={buttonStyle()}>See all games</Link>
        </Empty>
      )}
      <ul>
        {games?.map((game) => (
          <GameRow key={game.id} game={game} price={lowestPrice(zones, game.zone_id)} saved onToggle={() => toggle(game)} />
        ))}
      </ul>
    </div>
  )
}
