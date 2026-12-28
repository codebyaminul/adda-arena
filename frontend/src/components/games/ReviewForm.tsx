// FR-30: the player reviews one game after a completed booking.
// Example: <ReviewForm booking={booking} onDone={reload} />
import { Star } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { useData } from '../../services/useData'
import type { Booking, Game } from '../../types'
import { Button } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { ErrorNote, Loading } from '../shared/Notice'
import { useToast } from '../shared/Toast'

export function ReviewForm({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const { data: allGames, error, reload } = useData<Game[]>('/games')
  const toast = useToast()

  const [gameId, setGameId] = useState('')
  const [stars, setStars] = useState(0) // 0 means nothing chosen yet
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<{ game?: string; stars?: string; comment?: string }>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  if (error) return <ErrorNote text={error} onRetry={reload} />
  if (!allGames) return <Loading />

  // Show only games of the booked zone. In the Squad room every game can be played.
  const zones = booking.zone_name.split(', ')
  const games = allGames.filter((game) => zones.includes(game.zone_name) || zones.includes('Squad room'))

  async function send(event: FormEvent) {
    event.preventDefault() // stops the browser from loading the page again

    const found = {
      game: gameId ? '' : 'Choose the game you played.',
      stars: stars ? '' : 'Choose 1 to 5 stars.',
      comment: comment.trim().length >= 5 ? '' : 'Comment needs at least 5 letters.',
    }
    setErrors(found)
    if (found.game || found.stars || found.comment) return

    setSending(true)
    setServerError('')
    try {
      await api.post('/reviews', { booking_id: booking.id, game_id: Number(gameId), stars, comment: comment.trim() })
      toast('Thanks, your review is on the game page')
      onDone()
    } catch (problem) {
      setServerError(errorText(problem))
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={send} noValidate className="grid max-w-xl gap-5">
      <Field label="Game you played" error={errors.game}>
        <select value={gameId} onChange={(event) => setGameId(event.target.value)} className={inputStyle}>
          <option value="">Choose a game</option>
          {games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
        </select>
      </Field>

      {/* Five radio buttons that look like stars, so the arrow keys work too */}
      <fieldset>
        <legend className="mb-1 font-bold">Stars</legend>
        <div className="-ml-1.5 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="grid size-12 cursor-pointer place-items-center rounded-control has-focus-visible:outline-3 has-focus-visible:outline-ink">
              <input
                type="radio"
                name={`stars-${booking.id}`}
                checked={stars === n}
                onChange={() => setStars(n)}
                aria-label={n === 1 ? '1 star' : `${n} stars`}
                className="sr-only"
              />
              <Star size={32} aria-hidden className={n <= stars ? 'fill-brand' : 'fill-white text-dusk'} />
            </label>
          ))}
        </div>
        {errors.stars && <p role="alert" className="mt-1 text-base font-semibold text-danger">{errors.stars}</p>}
      </fieldset>

      <Field label="Comment" error={errors.comment} hint="Other players see your first name and this comment.">
        <textarea rows={3} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} className={inputStyle} />
      </Field>

      {serverError && <ErrorNote text={serverError} />}
      <Button type="submit" disabled={sending} className="justify-self-start">{sending ? 'Posting…' : 'Post review'}</Button>
    </form>
  )
}
