// FR-04: the game list with search and a zone filter.
import { createFileRoute, Link } from '@tanstack/react-router'
import type { FormEvent } from 'react'
import { Button, buttonStyle } from '../../components/shared/Button'
import { inputStyle } from '../../components/shared/Field'
import { GameRow } from '../../components/games/GameRow'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { lowestPrice, SQUAD_ROOM } from '../../services/games'
import { useData } from '../../services/useData'
import { useWishlist } from '../../services/useWishlist'
import type { Game, Zone } from '../../types'

type Search = { search?: string; zone?: number }

export const Route = createFileRoute('/games/')({
  // The search is kept in the address, so the page can be shared and refreshed
  validateSearch: (search: Record<string, unknown>): Search => ({
    // String() because the router turns ?search=26 into a number
    search: search.search ? String(search.search) : undefined,
    zone: Number(search.zone) || undefined,
  }),
  component: Page,
})

// The router marks the link of the open address with aria-current="page". That one is dark.
const filterStyle =
  'flex min-h-12 items-center rounded-full border-2 border-ink px-3.5 font-bold sm:px-5 not-aria-[current=page]:hover:bg-haze aria-[current=page]:bg-ink aria-[current=page]:text-brand'

function Page() {
  const { search, zone } = Route.useSearch()
  const navigate = Route.useNavigate()
  const wishlist = useWishlist()
  const { data: zones } = useData<Zone[]>('/zones')

  // Put the filters into the address of the server, for example /games?search=pubg&zone_id=1
  const filters = new URLSearchParams()
  if (search) filters.set('search', search)
  if (zone) filters.set('zone_id', String(zone))
  const { data: games, error, reload } = useData<Game[]>(`/games?${filters}`)

  function sendSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const typed = new FormData(event.currentTarget).get('search') as string
    navigate({ search: { search: typed.trim() || undefined, zone } })
  }

  return (
    <div className="page-x py-12 md:py-16">
      <h1>Games</h1>
      <p className="mt-3 max-w-[56ch]">Every game is installed and updated. Book a seat in its zone and it is ready when you sit down.</p>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        {/* key: when the address changes, React makes a new input with the new text */}
        <form key={search ?? ''} role="search" onSubmit={sendSearch} className="flex w-full max-w-[480px] items-end gap-2">
          <label className="grow">
            <span className="mb-1 block font-bold">Search by name or type</span>
            <input type="search" name="search" defaultValue={search ?? ''} maxLength={80} className={inputStyle} />
          </label>
          <Button type="submit">Search</Button>
        </form>

        <nav aria-label="Zone" className="flex flex-wrap gap-2">
          <Link to="/games" search={{ search }} activeOptions={{ exact: true }} className={filterStyle}>All zones</Link>
          {/* The Squad room has no games of its own, so it is not a filter */}
          {zones?.filter((z) => z.id !== SQUAD_ROOM).map((z) => (
            <Link key={z.id} to="/games" search={{ search, zone: z.id }} activeOptions={{ exact: true }} className={filterStyle}>
              {z.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-8">
        {error && <ErrorNote text={error} onRetry={reload} />}
        {!games && !error && <Loading />}
        {games?.length === 0 && (
          <Empty text={search ? `No game matches "${search}". Try a shorter word or another zone.` : 'There are no games in this zone yet. Look in the other zones.'}>
            <Link to="/games" className={buttonStyle()}>Show all games</Link>
          </Empty>
        )}
        <ul>
          {games?.map((game) => (
            <GameRow
              key={game.id}
              game={game}
              price={lowestPrice(zones, game.zone_id)}
              saved={wishlist.isSaved(game.id)}
              onToggle={wishlist.canSave ? () => wishlist.toggle(game) : undefined}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}
