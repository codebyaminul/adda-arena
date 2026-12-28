// FR-03: checks for values that come in the address, such as ?date=2027-01-08 or /users/5.
// checkBody() in check-form.js does the same job for forms.
import { AppError } from './errors.js'

// Example: const { date } = readQuery(z.object({ date: dateField }), req)
export function readQuery(shape, req) {
  const result = shape.safeParse(req.query)
  if (!result.success) throw new AppError(400, result.error.issues[0].message)
  return result.data
}

// Reads an id from the address, for example the 5 in /api/games/5. It must be a whole number above 0.
// Example: const id = readId(req.params.id, 'This user was not found.')
export function readId(text, message = 'Nothing was found at this address.') {
  const id = Number(text)
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, message)
  return id
}
