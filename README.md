# Adda Arena

Online Gaming Café Management and Booking System. A university practicum project.

Players book a seat at the café online, pay, find random teammates, and get 60% back if they can't come. The manager runs the front desk. The admin controls games, prices, coupons and sees the income.

## How to run

You need Node.js 22 or newer on Windows. MySQL is not installed separately: the project keeps its own copy in `database/.mysql`.

**First time only**

1. `npm run setup` installs the packages and makes the settings file `backend/.env`
2. `npm run db` starts MySQL. The first time it downloads about 280 MB. Leave this window open
3. In a second window, `npm run seed` fills the database with sample data

**Every time:** open three windows in this folder.

| Window | Command | What it is |
|---|---|---|
| 1 | `npm run db` | MySQL, on port 3307 |
| 2 | `npm run dev:backend` | the server, on port 5000 |
| 3 | `npm run dev:frontend` | the website: open http://localhost:5174 |

If PowerShell blocks npm, write `cmd /c "npm run db"` and the same for the others.

`npm run seed` also resets everything. It deletes all bookings and accounts you made.

## Accounts to try

The password is `demo1234` for all of them.

| Email | Role |
|---|---|
| player@adda.test | Player |
| manager@adda.test | Manager |
| admin@adda.test | Admin |

## Folders

| Folder | What is inside |
|---|---|
| [frontend/](frontend/README.md) | The pages: React and TypeScript |
| [backend/](backend/README.md) | The rules: Node.js and Express |
| [database/](database/README.md) | The tables and the sample data: MySQL |
| [docs/](docs/README.md) | Requirements, use cases, DFD, ERD, API list |
| [old-home/](old-home/README.md) | The first home page in plain HTML, kept as a backup |

## How one click travels

Example: a player presses "Hold 1 seat".

```
page            frontend/src/routes/book.tsx
  -> api        frontend/src/services/api.ts        sends POST /api/bookings
  -> route      backend/src/routes/bookings.js      checks login and input
  -> rules      backend/src/services/bookings.js    checks the date, works out the price
  -> MySQL      database/schema.sql                 refuses the seat if it is taken
```

The answer comes back the same way.

## Reading order, easiest first

1. `docs/1-requirements.md`: what the system must do
2. `database/schema.sql`: the 16 tables
3. `frontend/src/types.ts`: the same things, described for the pages
4. `backend/src/services/prices.js` and `dates.js`: small functions
5. `backend/src/routes/cafe.js`: the simplest route file
6. `backend/src/middleware/auth.js`: login and roles
7. `backend/src/routes/games.js`: CRUD
8. `backend/src/services/bookings.js`: the booking rules, the heart of the project
9. `backend/src/services/payments.js`: payment
10. `frontend/src/services/api.ts` and `useData.ts`: how pages get data
11. `frontend/src/routes/games.index.tsx`, then `book.tsx`

## Glossary

| Word | Meaning |
|---|---|
| API | The list of addresses the pages use to talk to the server |
| Component | A reusable piece of a page, such as a button |
| CRUD | Create, read, update, delete |
| Foreign key | An id that points to a row in another table |
| Front end, back end | What runs in the browser, and what runs on the server |
| Hash | A scrambled password that cannot be turned back |
| Hold | A seat kept for 10 minutes while the player pays |
| Middleware | A check that runs before the route, such as "are you logged in?" |
| Route | On the server: what to do for one address. In the front end: one page |
| Sandbox | A test version of a payment service, without real money |
| Seed | Filling the database with sample data |
| State | What a page remembers while it is open |
| Token | A signed text that proves who you are after login |
| Transaction (database) | Several changes that are all saved, or none of them |
| Transaction (money) | One payment or one refund |
| Validation | Checking input before using it |

## Settings you can add

They go in `backend/.env`. Restart the server after a change.

| Setting | Without it | With it |
|---|---|---|
| `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD` | A demo payment page, no real money | SSLCommerz sandbox. Get free test values from their website |
| `ANTHROPIC_API_KEY` | Ask Adda uses a simple helper that looks for keywords | Ask Adda is answered by AI. The key costs money when it is used |
