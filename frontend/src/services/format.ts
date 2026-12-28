// Money and dates are written the same way on every page because of this file.
// A date is always text like "2027-01-08".

export const taka = (amount: number) => '৳' + amount.toLocaleString('en-US')

export function toDateText(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const today = () => toDateText(new Date())

export function addDays(dateText: string, days: number) {
  const date = new Date(dateText + 'T00:00:00')
  date.setDate(date.getDate() + days)
  return toDateText(date)
}

// "2027-01-08" becomes "Fri 8 Jan"
export function niceDate(dateText: string) {
  const date = new Date(dateText.slice(0, 10) + 'T00:00:00')
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' })
  const month = date.toLocaleDateString('en-GB', { month: 'short' })
  return `${weekday} ${date.getDate()} ${month}`
}

// "Today", "Tomorrow" or "Fri 8 Jan"
export function dayName(dateText: string) {
  if (dateText === today()) return 'Today'
  if (dateText === addDays(today(), 1)) return 'Tomorrow'
  return niceDate(dateText)
}

// "18:00:00" becomes "6 PM"
export function niceTime(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  const half = hour < 12 ? 'AM' : 'PM'
  const shown = hour % 12 === 0 ? 12 : hour % 12
  return minute === 0 ? `${shown} ${half}` : `${shown}:${String(minute).padStart(2, '0')} ${half}`
}

// "18:00:00" and "20:00:00" become "6 PM to 8 PM"
export const slotTime = (slot: { start_time: string; end_time: string }) =>
  `${niceTime(slot.start_time)} to ${niceTime(slot.end_time)}`

// "2027-01-08 16:00:00" becomes "Fri 8 Jan, 4 PM"
export const niceDateTime = (text: string) => `${niceDate(text)}, ${niceTime(text.slice(11))}`
