// FR-03: checks what the browser sent before it touches the database.
import { z } from 'zod'
import { AppError } from '../errors.js'
import { toDateText } from '../services/dates.js'

// Example: router.post('/', checkBody(z.object({ name: z.string().min(2) })), ...)
// After it, req.body holds only the checked values.
export function checkBody(shape) {
  return (req, res, next) => {
    const result = shape.safeParse(req.body ?? {})
    if (!result.success) throw new AppError(400, result.error.issues[0].message)
    req.body = result.data
    next()
  }
}

// "2027-02-31" looks like a date but does not exist. JavaScript turns it into 3 March,
// so we turn it back into text and see if it is still the same.
function isRealDate(text) {
  const date = new Date(text + 'T00:00:00')
  return !Number.isNaN(date.getTime()) && toDateText(date) === text
}

// Pieces that many routes use
export const dateField = z.string('Choose a date.').regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.')
  .refine(isRealDate, 'This day does not exist.')
export const idField = z.coerce.number('Choose one from the list.').int('Choose one from the list.').positive('Choose one from the list.')
export { z }
