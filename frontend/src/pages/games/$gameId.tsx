// FR-04: one game with its photo, price and reviews.
import { createFileRoute, Link } from '@tanstack/react-router'
import { buttonStyle } from '../../components/shared/Button'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { SaveButton } from '../../components/games/SaveButton'
import { AverageStars, Stars } from '../../components/games/Stars'
import { niceDate, taka } from '../../services/format'
import { lowestPrice, teamText } from '../../services/games'
import { useData } from '../../services/useData'
import { useWishlist } from '../../services/useWishlist'
import type { Game, Review, Zone } from '../../types'

export const Route = createFileRoute('/games/$gameId')({ component: Page })

function Page() {
  const { gameId } = Route.useParams()
  const { data: game, error, reload } = useData<Game>(`/games/${encodeURIComponent(gameId)}`)
  const { data: zones } = useData<Zone[]>('/zones')
  const wishlist = useWishlist()

  if (error) {
    return (
      <div className="page-x py-12 md:py-16">
        <ErrorNote text={error} onRetry={reload} />
        <Link to="/games" className={`${buttonStyle()} mt-6`}>See all games</Link>
      </div>
    )
  }
  if (!game) return <div className="page-x py-12"><Loading /></div>

  const price = lowestPrice(zones, game.zone_id)

  return (
    <div className="page-x py-8 md:py-12">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2 lg:items-center">
        <img src={game.photo} alt="" className="aspect-[3/2] w-full rounded-panel bg-haze object-cover" />

        <div>
          <h1>{game.name}</h1>
          <p className="mt-3 text-xl text-dusk">{game.genre}, {teamText(game.team_size)}</p>
          <p className="mt-2"><AverageStars stars={game.stars} count={game.review_count} /></p>
          <p className="mt-6 max-w-[52ch]">{game.description}</p>

          <p className="mt-6 border-t-2 border-haze pt-6">
            Played in the {game.zone_name}
            {price !== undefined && <>, from <b className="text-2xl">{taka(price)}</b> a seat for two hours</>}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/book" search={{ zone: game.zone_id }} className={buttonStyle()}>Book a seat</Link>
            <Link to="/squads" search={{ game: game.id }} className={buttonStyle('plain')}>Find a squad</Link>
            {wishlist.canSave && (
              <SaveButton name={game.name} saved={wishlist.isSaved(game.id)} onToggle={() => wishlist.toggle(game)} />
            )}
          </div>
        </div>
      </div>

      <Reviews gameId={game.id} />
    </div>
  )
}

// FR-30: what players wrote after a finished booking
function Reviews({ gameId }: { gameId: number }) {
  const { data: reviews, error, reload } = useData<Review[]>(`/games/${gameId}/reviews`)

  return (
    <section className="mt-16 max-w-[820px]">
      <h2 className="mb-5">What players say</h2>
      {error && <ErrorNote text={error} onRetry={reload} />}
      {!reviews && !error && <Loading />}
      {reviews?.length === 0 && (
        <Empty text="No reviews yet. After you have played, open the booking and write the first one.">
          <Link to="/bookings" className={buttonStyle('plain')}>Go to my bookings</Link>
        </Empty>
      )}
      <ul>
        {reviews?.map((review) => (
          <li key={review.id} className="border-t-2 border-haze py-5">
            <Stars stars={review.stars} />
            <p className="mt-1 break-words">{review.comment}</p>
            <p className="mt-1 text-base text-dusk">{review.player}, played {niceDate(review.play_date)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
