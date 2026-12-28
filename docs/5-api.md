# 5. API list

The pages (front end) and the server (back end) talk through these addresses. Every address starts with `/api`. The file names are inside `backend/src`.

- **Who** says who may use it. The server checks this, not only the page.
- The shapes in the "Gives back" column are the types in [types.ts](../frontend/src/types.ts).
- If something is wrong, the server answers `{ "message": "what went wrong" }` with one of these codes: 400 wrong input, 401 not logged in, 403 not allowed, 404 not found, 409 someone was faster, 429 too many questions.
- A list address gives a plain list. Add and edit give back the saved item. Delete gives `{ "ok": true }`.

## Account: `account/account.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| POST /auth/register | all | name, email, phone, password | { token, user: User } |
| POST /auth/login | all | email, password | { token, user: User } |
| GET /auth/me | logged in | | User |
| PUT /auth/me | logged in | name, phone | User |

## Café: `booking/cafe.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| GET /zones | all | | Zone[] |
| GET /slots | all | | Slot[] |
| PUT /zones/:id | admin | price_day, price_night, weekend_extra | Zone |

## Games: `games/games.routes.js`, `wishlist.routes.js`, `reviews.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| GET /games | all | ?search= &zone_id= | Game[], active only |
| GET /games/all | admin | | Game[], hidden ones too |
| GET /games/:id | all | | Game |
| GET /games/:id/reviews | all | | Review[], newest first |
| POST /games | admin | zone_id, name, genre, team_size, photo, description, is_active | Game |
| PUT /games/:id | admin | same | Game |
| DELETE /games/:id | admin | | hides the game (is_active = 0), so old reviews and squads stay |
| GET /wishlist | player | | Game[] |
| POST /wishlist | player | game_id | { ok } |
| DELETE /wishlist/:gameId | player | | { ok } |
| POST /reviews | player | booking_id, game_id, stars, comment | { ok } |

## Booking: `booking/bookings.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| GET /bookings/free | all | ?date= | FreeSlot[] |
| GET /bookings/seats | all | ?date= &slot_id= &zone_id= | { price, seats: Seat[] } |
| POST /bookings | player | date, slot_id, seat_ids | Booking (pending, held 10 minutes) |
| GET /bookings | player | | Booking[], only their own |
| GET /bookings/:id | owner, manager, admin | | Booking & { transactions: Transaction[] } |
| POST /bookings/:id/quote | owner | coupon, use_points | Quote. Saves nothing |
| POST /bookings/:id/cancel | owner | | { refund, booking: Booking } |

## Payment: `booking/payments.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| POST /payments/start | owner | booking_id, coupon, use_points | { url } where the browser goes next |
| GET /payments/demo/:ref | owner | | { amount, booking_code } |
| POST /payments/demo/:ref | owner | result: success or failed | { booking_id } |
| POST /payments/sslcommerz/:result | SSLCommerz | their form | sends the browser back to our site |

## Playing together: `squads/squads.routes.js`, `tournaments/tournaments.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| GET /squads | player: own. manager, admin: all | | Squad[] |
| POST /squads/find | player | game_id, date, slot_id | Squad |
| GET /squads/:id | member, manager, admin | | Squad |
| POST /squads/:id/leave | member | | { ok } |
| POST /squads/:id/close | manager, admin | | Squad |
| GET /squads/:id/messages | member, manager, admin | ?after= last message id | Message[] |
| POST /squads/:id/messages | member | text | Message |
| GET /tournaments | all | | Tournament[] |
| GET /tournaments/:id | all | | Tournament & { teams: Team[] } |
| POST /tournaments | manager, admin | game_id, title, starts_at, max_teams, entry_fee, prize, status | Tournament |
| PUT /tournaments/:id | manager, admin | same | Tournament |
| DELETE /tournaments/:id | manager, admin | | { ok } |
| POST /tournaments/:id/teams | player | team_name | Team (pending) |
| PUT /tournaments/teams/:id | manager, admin | status, fee_paid | Team |

## Ask Adda: `ask/ask.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| POST /ask | all | messages: { role: user or assistant, text }[] | { answer, by: ai or simple } |

## Front desk: `manager/desk.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| GET /desk/bookings | manager, admin | ?date= | Booking[] of that day |
| GET /desk/find | manager, admin | ?code= | Booking |
| POST /desk/check-in | manager, admin | code | { booking: Booking, points } |
| POST /desk/walk-in | manager, admin | customer_name, date, slot_id, seat_ids | Booking |
| POST /desk/block | manager, admin | reason, date, slot_id, seat_ids | Booking |
| POST /desk/bookings/:id/cancel | manager, admin | | { refund, booking: Booking }, 100% back |

## Admin: `admin/reports.routes.js`, `users.routes.js`, `coupons.routes.js`

| Address | Who | Sends | Gives back |
|---|---|---|---|
| GET /reports/income | admin | ?group=day, week or month &from= &to= | ReportRow[] |
| GET /reports/transactions | admin | ?from= &to= | Transaction[] |
| GET /users | admin | ?search= | User[] |
| PUT /users/:id/role | admin | role | User |
| GET /coupons | admin | | Coupon[] |
| POST /coupons | admin | code, percent_off, expires_on, is_active | Coupon |
| PUT /coupons/:id | admin | same | Coupon |
| DELETE /coupons/:id | admin | | { ok }. A used coupon cannot be deleted, only turned off |
