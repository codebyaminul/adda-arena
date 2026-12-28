// FR-03: checks for values that come in the address, such as ?date=2027-01-08 or /users/5.
// checkBody() in validate.js does the same job for forms.
import { AppError } from '../errors.js'
import { toDateText } from '../services/dates.js'
import { z } from './validate.js'

// A date must look like "2027-01-08" and must also be a real day.
// JavaScript turns 31 February into 3 March. If the text changes, the day does not exist.
export const realDate = z.string('Choose a date.')
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.')
  .refine((text) => toDateText(new Date(text + 'T00:00:00')) === text, 'This date does not exist. Choose another one.')

// Example: const { date } = readQuery(z.object({ date: realDate }), req)
export function readQuery(shape, req) {
  const result = shape.safeParse(req.query)
  if (!result.success) throw new AppError(400, result.error.issues[0].message)
  return result.data
}

// Example: const id = readId(req, 'This user was not found.')
export function readId(req, message) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, message)
  return id
}
