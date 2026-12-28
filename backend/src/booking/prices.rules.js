// FR-09: the price of one seat for one slot.
import { isWeekend } from '../shared/dates.js'

export function priceFor(zone, slot, date) {
  // Comparing text works here because the hours always have two digits
  const isNight = slot.start_time >= '18:00:00'
  const price = isNight ? zone.price_night : zone.price_day
  return isWeekend(date) ? price + zone.weekend_extra : price
}
