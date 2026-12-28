// Reads games from the database. The games and wishlist addresses both use it.
import { query } from '../shared/db.js'

// "where" is SQL written by us, never by the user. User values go in the list.
// Example: findGames('g.id = ?', [5])
export async function findGames(where, values = []) {
  const rows = await query(
    `SELECT g.id, g.zone_id, z.name AS zone_name, g.name, g.genre, g.team_size, g.photo, g.description, g.is_active,
       ROUND(AVG(r.stars), 1) AS stars,
       COUNT(r.id) AS review_count
     FROM games g
     JOIN zones z ON z.id = g.zone_id
     LEFT JOIN reviews r ON r.game_id = g.id   -- LEFT JOIN keeps games that have no reviews yet
     WHERE ${where}
     GROUP BY g.id
     ORDER BY g.name`, values)

  // MySQL saves true and false as 1 and 0
  return rows.map((game) => ({ ...game, is_active: Boolean(game.is_active) }))
}
