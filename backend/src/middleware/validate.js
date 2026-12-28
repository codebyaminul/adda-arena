// FR-03: checks what the browser sent before it touches the database.
import { z } from 'zod'
import { AppError } from '../errors.js'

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

// Pieces that many routes use
export const dateField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.')
export const idField = z.coerce.number('Choose one from the list.').int().positive('Choose one from the list.')
export { z }
