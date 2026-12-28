# backend

The server. It checks every request and it is the only part that talks to MySQL.

## The path of one request

```
src/server.js      starts the server
src/app.js         sends each address to the right route file
src/middleware/    checks: logged in? right role? correct input?
src/routes/        one file per thing: reads the request, sends the answer
src/services/      the rules, used by the routes
src/db.js          sends SQL to MySQL
```

`src/errors.js` holds `AppError`, an error with a message the user may see.

## middleware

| File | What it does |
|---|---|
| `auth.js` | Reads the login token and checks the role |
| `validate.js` | Checks what a form sent |
| `query.js` | Checks values in the address, such as `?date=` |

## routes, easiest first

| File | What it does |
|---|---|
| `cafe.js` | Zones, times and prices |
| `wishlist.js` | Saved games |
| `coupons.js` | Add, see, edit and delete coupons |
| `games.js` | Add, see, edit and hide games |
| `auth.js` | Register and log in |
| `users.js` | The admin changes roles |
| `reviews.js` | Reviews after a completed booking |
| `bookings.js` | Free seats, book, cancel |
| `payments.js` | Pay for a booking |
| `desk.js` | Check-in, walk-in, block a seat, cancel by the café |
| `squads.js` | Squad finder and chat |
| `tournaments.js` | Tournaments and teams |
| `reports.js` | Income |
| `ask.js` | Ask Adda |

## services, the most important ones

| File | The rule inside |
|---|---|
| `prices.js` | Day, night and weekend price |
| `bookings.js` | No double-booking, 10-minute hold, 60% and 100% refund |
| `payments.js` | Coupon, points, confirm after payment |
| `sslcommerz.js` | The payment service. Used only when the keys are in `.env` |
| `squads.js` | Random squad, never too many players |
| `tournaments.js` | Team limit |
| `cafeFacts.js`, `askAi.js`, `askSimple.js` | Ask Adda: the facts, the AI answer, the answer without AI |

## scripts

| File | What it does |
|---|---|
| `make-env.js` | Makes `.env` with a random secret |
| `start-db.js` | Starts MySQL |
| `seed.js` | Empties the database and fills it with sample data |

All addresses are listed in [docs/5-api.md](../docs/5-api.md).
