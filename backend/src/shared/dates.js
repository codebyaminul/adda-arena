// Small helpers for dates. A date is always text like "2027-01-08".

export function toDateText(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const today = () => toDateText(new Date())

export function addDays(dateText, days) {
  const date = new Date(dateText + 'T00:00:00')
  date.setDate(date.getDate() + days)
  return toDateText(date)
}

// True if the slot has started. startTime is text like "18:00:00".
export const hasStarted = (dateText, startTime) => new Date(`${dateText}T${startTime}`) <= new Date()

// Friday is 5 and Saturday is 6 in JavaScript
export function isWeekend(dateText) {
  const day = new Date(dateText + 'T00:00:00').getDay()
  return day === 5 || day === 6
}

// FR-08: the group a slot belongs to
export function partOfDay(startTime) {
  const hour = Number(startTime.slice(0, 2))
  if (hour < 12) return 'Morning'
  if (hour < 16) return 'Afternoon'
  if (hour < 20) return 'Evening'
  return 'Night'
}
