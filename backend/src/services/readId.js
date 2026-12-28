// Reads an id from the address, for example the 5 in /api/games/5.
// Anything that is not a whole number above 0 is answered with "not found".
import { AppError } from '../errors.js'
import { idField } from '../middleware/validate.js'

export function readId(text) {
  const result = idField.safeParse(text)
  if (!result.success) throw new AppError(404, 'Nothing was found at this address.')
  return result.data
}
