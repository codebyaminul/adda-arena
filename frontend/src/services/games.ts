// Small helpers for everything that shows a game.
import type { Zone } from '../types'

export const SQUAD_ROOM = 3 // the id of the Squad room. It has no games of its own.

// Two players is one against one. More players is a squad.
export const teamText = (teamSize: number) => (teamSize === 2 ? '1 vs 1' : `squad of ${teamSize}`)

// The lowest price of a zone, for "from ৳200". It is undefined while the zones are loading.
export function lowestPrice(zones: Zone[] | null, zoneId: number) {
  const zone = zones?.find((z) => z.id === zoneId)
  return zone && Math.min(zone.price_day, zone.price_night)
}

// Every photo in public/photos. A browser cannot look inside a folder, so the names are written here.
// Added a new photo to the folder? Add its name here too.
export const gamePhotos = [
  'football', 'lan', 'shooter', 'controllers', 'esports', 'pc-room', 'console', 'tournament', 'night', 'squad', 'hero', 'counter',
].map((name) => `/photos/${name}.jpg`)
