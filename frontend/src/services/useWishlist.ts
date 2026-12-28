// FR-05: the saved games of the player, and one function to save or remove a game.
// Example: const { isSaved, toggle, canSave } = useWishlist()
import { useLocation, useNavigate } from '@tanstack/react-router'
import { useToast } from '../components/shared/Toast'
import type { Game } from '../types'
import { api, errorText } from './api'
import { useData } from './useData'
import { useUser } from './user'

export function useWishlist() {
  const { user } = useUser()
  const navigate = useNavigate()
  const toast = useToast()
  const here = useLocation({ select: (location) => location.href })

  // Only players have a wishlist. For others the path is null, so nothing is loaded.
  const { data: games, error, loading, reload } = useData<Game[]>(user?.role === 'player' ? '/wishlist' : null)

  const isSaved = (gameId: number) => games?.some((game) => game.id === gameId) ?? false

  async function toggle(game: Game) {
    // A guest goes to login first, and then comes back to this page
    if (!user) return navigate({ to: '/login', search: { next: here } })
    try {
      if (isSaved(game.id)) {
        await api.delete(`/wishlist/${game.id}`)
        toast(`${game.name} removed from your saved games`)
      } else {
        await api.post('/wishlist', { game_id: game.id })
        toast(`${game.name} saved`)
      }
      reload()
    } catch (problem) {
      toast(errorText(problem))
    }
  }

  // The café staff cannot save games, so they do not see the button
  const canSave = !user || user.role === 'player'
  return { games, error, loading, reload, isSaved, toggle, canSave }
}
