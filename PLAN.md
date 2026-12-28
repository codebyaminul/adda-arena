# Adda Arena: project plan

**Full title:** Online Gaming Café Management and Booking System
**Site name:** Adda Arena

**In one line:** Players book a seat at the café online, pay, find random teammates, and get 60% back if they can't come.

**Status:** built. This file is the plan it was built from. To run the project, read [README.md](README.md).

---

## 1. Tools

| Part | Tool | What it does |
|---|---|---|
| Pages | React + TypeScript | Builds the pages from small pieces. TypeScript warns about mistakes |
| Dev tool | Vite | Runs and builds the front end |
| Styling | Tailwind CSS | Style classes written next to the HTML |
| Page links | TanStack Router | One file = one page |
| Server | Node.js + Express (JavaScript) | Rules, login, validation |
| Database | MySQL | Stores everything |
| Payment | SSLCommerz sandbox | Test payments, no real money |
| PDF | jsPDF | Makes PDFs in the browser. Its built-in fonts have no ৳ sign, so PDFs say "Tk" |
| QR | A small QR library | Makes the check-in code |
| AI | A chat API, called only by our server | "Ask Adda" helper. We use Claude |

MySQL is kept inside the project folder, so it does not have to be installed.

This replaces the first plan, which used plain HTML and PHP.

## 2. Folders

```
frontend/   pages, buttons, forms
backend/    rules, login, validation
database/   tables, sample data
docs/       requirements, diagrams
README.md   how to run, glossary, reading order
```

## 3. Gap list: what was missing before we started

At that time there was only one home page in plain HTML.

| Feature | Before | Missing |
|---|---|---|
| Free slot board | Works with sample numbers | Seat numbers, Morning/Evening groups, day/night/weekend price |
| Squad finder | Picks random names | Real players, chat |
| Games list | List with a save button | Search, details, reviews, CRUD |
| Tournaments | Text only | Registration, team limit, approval, CRUD |
| Refund | Calculator only | Real cancel button, refund record |
| Login and roles | Nothing | All |
| Checkout, coupon, points | Nothing | All |
| QR, PDF, reminder | Nothing | All |
| Manager and admin pages | Nothing | All |
| AI helper | Nothing | All |

The home page's colours, font, photos and text will be reused in the React version. The old file is kept in `old-home/`.

## 4. Business rules

**Slots:** 10 AM to 10 PM, six a day, two hours each.

| Group | Slots |
|---|---|
| Morning | 10 AM to 12 PM |
| Afternoon | 12 to 2 PM, 2 to 4 PM |
| Evening | 4 to 6 PM, 6 to 8 PM |
| Night | 8 to 10 PM |

**Price per slot** (sample values, admin can change them)

| Zone | Seats | Day | From 6 PM | Friday and Saturday |
|---|---|---|---|---|
| PC zone | 20 | ৳200 | ৳240 | +৳40 |
| PS5 zone | 6 | ৳300 | ৳360 | +৳60 |
| Squad room (4 PCs) | 2 rooms | ৳700 | ৳840 | +৳100 |

Example: one PC seat, Friday 6 PM = 240 + 40 = ৳280.

**Booking states**

```
              pays in time               QR check-in
  pending  ----------------> confirmed ----------------> completed
     |                           |
     | 10 minutes, no payment    | player or café cancels
     '-------> cancelled <-------'
```

**Refund**

| Who cancels | Money back |
|---|---|
| Player, before the start time | 60% of what was paid |
| Player, after the start time | Cannot cancel, 0% |
| Café | 100% |

Points used on a cancelled booking are returned.

**Points:** 1 point for every ৳10 paid, given at check-in. 100 points = ৳50 off.

**Squads:** random players with the same game, day and slot. Team size comes from the game: PUBG 4, FC 26 2.

**Tournaments:** manager creates, player registers a team, manager approves. Registration stops at the team limit.

## 5. What we took from the turf project, and what changed

| Turf rule | Here | Why |
|---|---|---|
| Manager confirms each online booking | **Payment confirms it** | The player already paid in full and the seat is already held. Nobody has to wait |
| Pay an advance, rest at the turf | **Pay in full** | Your refund rule is 60% of the payment. One payment is simpler to explain |
| Host creates a tournament, manager approves | **Manager creates it** | It is one café and it runs its own events |
| One slot = one turf | **One slot = many seats** | So the double-booking rule works per seat |
| 10-minute hold, walk-ins, blocked slots, cancel any time, review after completed | Same | |
| Offline dashboard, stay-or-leave deadlines | Not used | Too complex for this project |

## 6. Similar sites

I read one real café site, [House of Gaming, Chennai](https://gentle-stroopwafel-24f528.netlify.app/).

- **Worth copying:** prices shown by zone in one place, tournaments with places and prize, private rooms for groups.
- **Our advantage:** their form is only a request, confirmed on WhatsApp within 30 minutes. Ours shows real free seats and confirms at once.

A search did not find a Dhaka gaming café with online seat booking. That does not prove there is none.

## 7. Design

Same look as the current home page: one brand colour (yellow `#FFC629`) with dark aubergine `#25103F`, one font (Anek Bangla), real photos, rounded corners, prices shown as "from ৳".

## 8. How it was built

First a shared base: database, booking rules, types, empty pages and the [API list](docs/5-api.md). Then four parts at the same time, each on its own git branch, and all merged into `main`.

| Branch | Part | FR |
|---|---|---|
| base | Tables, sample data, booking rules, login check, shared components | 02, 07, 08, 09, 11, 12, 16, 19, 20 |
| games | Accounts, home page, games, wishlist, reviews | 01 to 06, 30 |
| booking | Slot board, seats, checkout, payment, my bookings, receipts | 07 to 19, 35 |
| together | Squads, chat, tournaments, Ask Adda | 24 to 29, 36 |
| admin | Front desk, coupons, prices, users, income | 20 to 23, 31 to 35 |
