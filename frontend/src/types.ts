// Every "thing" in the project is described here once.
// The names match the columns in database/schema.sql.
// Dates are text: play_date is "2027-01-08", start_time is "18:00:00".

export type Role = 'player' | 'manager' | 'admin'

export type User = {
  id: number
  name: string
  email: string
  phone: string
  role: Role
  points: number
}

// ---------- The café ----------

export type Zone = {
  id: number
  name: string
  price_day: number
  price_night: number
  weekend_extra: number
}

export type Slot = { id: number; start_time: string; end_time: string }

export type PartOfDay = 'Morning' | 'Afternoon' | 'Evening' | 'Night'

// One row of the free slot board
export type FreeSlot = Slot & {
  part_of_day: PartOfDay
  has_started: boolean
  zones: { zone_id: number; zone_name: string; price: number; free: number; total: number }[]
}

export type Seat = { id: number; label: string; is_free: boolean }

export type Game = {
  id: number
  zone_id: number
  zone_name: string
  name: string
  genre: string
  team_size: number
  photo: string
  description: string
  is_active: boolean
  stars: number | null // average, null when there are no reviews
  review_count: number
}

export type Review = { id: number; stars: number; comment: string; player: string; play_date: string }

export type Coupon = {
  id: number
  code: string
  percent_off: number
  expires_on: string
  is_active: boolean
}

// ---------- Booking and money ----------

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export type Booking = {
  id: number
  code: string
  user_id: number | null
  customer: string | null
  type: 'online' | 'walk_in' | 'block'
  status: BookingStatus
  play_date: string
  slot_id: number
  start_time: string
  end_time: string
  has_started: boolean
  zone_name: string
  seat_labels: string // "PC-01, PC-02"
  seat_price: number // price of the seats before any discount
  total: number // what the player pays
  points_used: number
  coupon_code: string | null
  paid: number
  refunded: number
  hold_until: string | null
  checked_in_at: string | null
  is_reviewed: boolean
}

// What a promo code and points do to the price
export type Quote = { seat_price: number; coupon_off: number; points_off: number; points_used: number; total: number }

export type Transaction = {
  id: number
  booking_id: number
  booking_code: string
  customer: string | null
  type: 'payment' | 'refund'
  amount: number
  method: 'online' | 'cash'
  gateway_ref: string | null
  status: 'pending' | 'success' | 'failed'
  created_at: string
}

// ---------- Playing together ----------

export type Squad = {
  id: number
  game_id: number
  game_name: string
  team_size: number
  slot_id: number
  play_date: string
  start_time: string
  end_time: string
  status: 'open' | 'full' | 'closed'
  members: { id: number; name: string }[]
}

export type Message = { id: number; user_id: number; name: string; text: string; sent_at: string }

export type Tournament = {
  id: number
  game_id: number
  game_name: string
  title: string
  starts_at: string // "2027-01-08 16:00:00"
  max_teams: number
  team_count: number // approved and pending teams. Rejected teams are not counted
  entry_fee: number
  prize: string
  status: 'open' | 'finished' | 'cancelled'
}

export type Team = {
  id: number
  tournament_id: number
  captain_id: number
  captain: string
  team_name: string
  status: 'pending' | 'approved' | 'rejected'
  fee_paid: boolean
}

// ---------- Reports ----------

export type ReportGroup = 'day' | 'week' | 'month'

export type ReportRow = {
  period: string // "2027-01-08" for a day or the Monday of a week, "2027-01" for a month
  bookings: number // how many payments
  payments: number
  refunds: number
  income: number // payments minus refunds
}
