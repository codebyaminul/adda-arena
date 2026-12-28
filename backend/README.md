# backend

The server. It checks every request, and it is the only part that talks to MySQL.

## The path of one request

```
src/server.js            starts the server
src/app.js               sends each address to the right file
src/shared/check-...     logged in? right role? correct input?
src/<part>/*.routes.js   reads the request and sends the answer
src/<part>/*.rules.js    the rules
src/shared/db.js         sends SQL to MySQL
```

The file name tells its job: `routes` means "which address does what", `rules` means "what is allowed".

## One folder for each part

| Folder | File | What it does |
|---|---|---|
| `account/` | `account.routes.js` | Register, log in, my details |
| `games/` | `games.routes.js` | Add, see, edit and hide games |
| | `games.rules.js` | Reads games from the database |
| | `wishlist.routes.js` | Saved games |
| | `reviews.routes.js` | Reviews after a completed booking |
| `booking/` | `cafe.routes.js` | Zones, times and prices |
| | `prices.rules.js` | Day, night and weekend price |
| | `bookings.routes.js` | Free seats, book, cancel |
| | `bookings.rules.js` | No double-booking, 10-minute hold, 60% and 100% refund |
| | `payments.routes.js` | Pay for a booking |
| | `payments.rules.js` | Coupon, points, confirm after payment |
| | `sslcommerz.js` | The payment service. Used only when the keys are in `.env` |
| `squads/` | `squads.routes.js` | Squad finder and chat |
| | `squads.rules.js` | Random squad, never too many players |
| `tournaments/` | `tournaments.routes.js` | Tournaments and teams |
| | `tournaments.rules.js` | Team limit |
| `ask/` | `ask.routes.js` | Ask Adda |
| | `cafe-facts.js` | The facts it may talk about |
| | `answer-simple.js`, `answer-with-ai.js` | The answer without AI, and with AI |
| `manager/` | `desk.routes.js` | Check-in, walk-in, block a seat, cancel by the café |
| `admin/` | `reports.routes.js` | Income |
| | `coupons.routes.js` | Add, see, edit and delete coupons |
| | `users.routes.js` | Change roles |
| `shared/` | `db.js` | The only file that connects to MySQL |
| | `errors.js` | An error with a message the user may see |
| | `dates.js` | Small helpers for dates |
| | `check-login.js` | Reads the login token and checks the role |
| | `check-form.js` | Checks what a form sent |
| | `check-address.js` | Checks values in the address, such as `?date=` |

## scripts

| File | What it does |
|---|---|
| `make-env.js` | Makes `.env` with a random secret |
| `start-db.js` | Starts MySQL |
| `prepare-data.js` | Used by `start.bat`: waits for MySQL, and fills it if it is empty |
| `seed.js` | Empties the database and fills it with sample data |

All addresses are listed in [docs/5-api.md](../docs/5-api.md).
