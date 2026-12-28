# Adda Arena

**Online Gaming Café Management and Booking System.** A university practicum project.

Players book a seat at a gaming café online, pay, and find random teammates. If they can't come, they get 60% of the money back. The manager runs the front desk. The admin controls games, prices and coupons, and sees the income.

## How to run it

You need Windows and [Node.js](https://nodejs.org) (the LTS version, 22 or newer). You do not need to install MySQL.

1. On GitHub, press the green **Code** button, then **Download ZIP**
2. Right-click the ZIP and choose **Extract All**
3. Open the folder and double-click **start.bat**

The first time needs internet and takes some minutes, because it downloads MySQL (about 280 MB). After that it starts quickly. The website opens by itself at http://localhost:5000. If the page is empty, wait a few seconds and refresh.

Keep both black windows open while you use it. Close them to stop.

## Accounts to try

The password is `demo1234` for all of them.

| Email | Role | What you see |
|---|---|---|
| player@adda.test | Player | Booking, squads, tournaments, saved games |
| manager@adda.test | Manager | Front desk: check-in, walk-ins, blocked seats |
| admin@adda.test | Admin | Dashboard: income, games, coupons, prices, users |

## A 5-minute demo

1. Log in as the player. On the home page, pick a time and choose two seats
2. Type the promo code `ADDA10`, pay on the demo page, and download the receipt (PDF)
3. Cancel the booking and see the 60% refund
4. Open Squads, pick a game, and send a message in the chat
5. Log in as the manager. Add a walk-in customer and block a seat
6. Log in as the admin. See the income chart, add a game, change a price

## Folders

Each part of the website has its own folder, and the names are the same in the front end and the back end.

```
frontend/src/            what people see (React, TypeScript)
  pages/                 one file is one page
    (home)/              home page
    (account)/           log in, register, my account, saved games
    (booking)/           choose a seat, pay, my bookings
    games/               game list and game details
    squads/              find a squad, chat
    tournaments/         tournaments
    ask/                 Ask Adda, the helper
    manager/             front desk
    admin/               admin dashboard
  components/            pieces of pages, in folders with the same names
  services/              getting data, dates and money, PDF files

backend/src/             the rules (Node.js, Express)
  account/  games/  booking/  squads/  tournaments/  ask/  manager/  admin/
  shared/                used by all parts: database, login check, form check

database/                tables and sample data (MySQL)
docs/                    requirements, use cases, DFD, ERD, API list
old-home/                the first home page in plain HTML, kept as a backup
```

Each main folder has its own README: [frontend](frontend/README.md), [backend](backend/README.md), [database](database/README.md), [docs](docs/README.md).

## What is used, and why

| Part | Tool | Why |
|---|---|---|
| Pages | React, TypeScript, Tailwind CSS | Pages are made from small pieces that can be used again |
| Server | Node.js, Express | Checks every request before it reaches the data |
| Data | MySQL | Keeps everything in tables, and stops double-booking |
| PDF and QR | jsPDF, qrcode | Receipts, reports and check-in codes |

## How one click travels

Example: a player presses "Hold 1 seat".

```
1. page     frontend/src/pages/(booking)/book.tsx
2. sender   frontend/src/services/api.ts                sends POST /api/bookings
3. route    backend/src/booking/bookings.routes.js      checks login and input
4. rules    backend/src/booking/bookings.rules.js       checks the date, works out the price
5. MySQL    database/schema.sql                         refuses the seat if it is taken
```

The answer comes back the same way.

## Reading order, easiest first

1. `docs/1-requirements.md`: what the system must do
2. `database/schema.sql`: the 16 tables
3. `frontend/src/types.ts`: the same things, described for the pages
4. `backend/src/booking/prices.rules.js`: how a price is worked out
5. `backend/src/booking/cafe.routes.js`: the simplest route file
6. `backend/src/shared/check-login.js`: login and roles
7. `backend/src/games/games.routes.js`: add, see, edit, delete
8. `backend/src/booking/bookings.rules.js`: the booking rules, the heart of the project
9. `backend/src/booking/payments.rules.js`: payment
10. `frontend/src/services/api.ts` and `useData.ts`: how pages get data
11. `frontend/src/pages/games/index.tsx`, then `frontend/src/pages/(booking)/book.tsx`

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

## What is real and what is a demo

- **Payment** uses a demo page, so no real money moves. The SSLCommerz code is written but has not been tried with real test keys.
- **Ask Adda** answers with a simple helper that looks for keywords. It uses AI only when an API key is added.
- **QR check-in** was tested with a fake camera, not a real one. Typing the booking code works too.
- **Check-in** works only from 30 minutes before a slot until it ends.
- Prices, people and tournaments are made up. Photos are from [Unsplash](https://unsplash.com).

## Working on the code

Open three windows in this folder. The website then changes as soon as you save a file.

| Window | Command | What it is |
|---|---|---|
| 1 | `npm run db` | MySQL, on port 3307 |
| 2 | `npm run dev:backend` | the server, on port 5000 |
| 3 | `npm run dev:frontend` | the website: open http://localhost:5174 |

After changing the front end, run `npm run build`, so that `start.bat` shows the new version too.

`npm run seed` starts again from zero. It deletes all bookings and accounts you made.

## If something goes wrong

| Problem | What to do |
|---|---|
| "Node.js is missing" | Install the LTS version from https://nodejs.org, then double-click `start.bat` again |
| Windows shows a blue "protected your PC" box | It appears for files from the internet. Press **More info**, then **Run anyway** |
| MySQL stops with a `VCRUNTIME140` message or code 3221225781 | Install the [Visual C++ Redistributable (X64)](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist) from Microsoft |
| The MySQL download stopped halfway | Delete the folder `database/.mysql` and start again |
| Port 5000 or 3307 is already in use | Close the other program, or change `PORT` or `DB_PORT` in `backend/.env` |
| PowerShell blocks npm | Use Command Prompt, or write `cmd /c "npm run db"` |
