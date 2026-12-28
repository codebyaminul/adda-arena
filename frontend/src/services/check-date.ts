// Checks for dates that come from the address bar or from a date box.
import { addDays, toDateText } from './format'

export const MAX_REPORT_DAYS = 366

// True only for a real day written like "2027-01-08"
export function isRealDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  // JavaScript turns 31 February into 3 March. If the text changes, the day does not exist.
  return toDateText(new Date(value + 'T00:00:00')) === value
}

// Says what is wrong with a from/to range. Empty text means the range is fine.
export function rangeProblem(from: string, to: string) {
  if (!isRealDate(from) || !isRealDate(to)) return 'Choose both dates.'
  if (from > to) return 'The first day must be before the last day.'
  if (to > addDays(from, MAX_REPORT_DAYS - 1)) return `Choose ${MAX_REPORT_DAYS} days or fewer.`
  return ''
}
