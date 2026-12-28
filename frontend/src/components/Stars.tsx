// Shows stars. Two forms:
// <Stars stars={4} /> draws five stars, four of them filled. Used for one review.
// <AverageStars stars={4.3} count={6} /> writes "4.3 (6 reviews)". Used for a game.
import { Star } from 'lucide-react'

export function Stars({ stars }: { stars: number }) {
  return (
    <span role="img" aria-label={`${stars} out of 5 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={22} aria-hidden className={n <= stars ? 'fill-brand' : 'fill-white text-dusk'} />
      ))}
    </span>
  )
}

export function AverageStars({ stars, count }: { stars: number | null; count: number }) {
  if (stars === null) return <span className="text-dusk">No reviews yet</span>
  return (
    <span className="inline-flex items-center gap-1.5">
      <Star size={20} aria-hidden className="shrink-0 fill-brand" />
      <span>
        <b>{stars.toFixed(1)}</b> ({count} {count === 1 ? 'review' : 'reviews'})
      </span>
    </span>
  )
}
