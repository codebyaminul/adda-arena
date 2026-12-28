// Names for the days, weeks and months of the income report.
// The page, the chart and the PDF all use this file, so they always say the same.
import type { ReportGroup } from '../types'
import { taka } from './format'

// Income is below 0 when refunds were bigger than payments. Then the minus goes before the ৳ sign.
export const signedTaka = (amount: number) => (amount < 0 ? '−' + taka(-amount) : taka(amount))

// "2027-01-08" becomes "8 Jan 2027"
export function longDate(dateText: string) {
  const date = new Date(dateText + 'T00:00:00')
  return `${date.getDate()} ${date.toLocaleDateString('en-GB', { month: 'short' })} ${date.getFullYear()}`
}

// "2027-01" becomes "Jan 2027"
const monthName = (month: string) => longDate(month + '-01').slice(2)

// For the table: "8 Jan 2027", "Week of 4 Jan 2027" or "Jan 2027"
export function periodName(period: string, group: ReportGroup) {
  if (group === 'month') return monthName(period)
  return group === 'week' ? `Week of ${longDate(period)}` : longDate(period)
}

// For the small space under the chart: "8 Jan" or "Jan 2027"
export const shortPeriod = (period: string, group: ReportGroup) =>
  group === 'month' ? monthName(period) : longDate(period).slice(0, -5) // cut off the year
