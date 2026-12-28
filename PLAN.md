# Adda Arena: project plan

**Full title:** Online Gaming Café Management and Booking System
**Site name:** Adda Arena

**In one line:** Players book a seat at the café online, pay, find random teammates, and get 60% back if they can't come.

**Status:** planning. Waiting for approval. Details are in [docs/](docs/README.md).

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
| AI | A chat API, called only by our server | "Ask Adda" helper. We pick the provider in the back-end stage |

Node.js is already installed. MySQL is needed only when the back end starts.

This replaces the first plan, which used plain HTML and PHP.

## 2. Folders

```
frontend/   pages, buttons, forms
backend/    rules, login, validation        (later)
database/   tables, sample data             (later)
docs/       requirements, diagrams
README.md   how to run, glossary, reading order   (piece 1)
```

## 3. Gap list: what exists now, what is missing

What exists is one home page in plain HTML.

| Feature | Now | Missing |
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

The home page's colours, font, photos and text will be reused in the React version. The old file is moved to `old-home/` first, not deleted.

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

## 8. Build order

One piece at a time. After each piece you read it, ask questions and answer 2 or 3 quiz questions.

**Front end** (data saved in the browser with localStorage)

| Piece | What | FR |
|---|---|---|
| 1 | Setup: folders, colours, types, sample data, header, footer, README | NFR-05 |
| 2 | Home page with slot board | 07, 08, 09 |
| 3 | Login, register, roles | 01, 02, 03 |
| 4 | Games, details, wishlist | 04, 05 |
| 5 | Book a seat, checkout, coupon, points | 10, 11, 12, 15, 16, 17, 18 |
| 6 | My bookings: cancel, refund, QR, PDF, reminder, review | 13, 14, 19, 21, 30, 35 |
| 7 | Squad finder and chat | 24, 25 |
| 8 | Tournaments | 28, 29 |
| 9 | Manager pages | 20, 21, 22, 23, 26, 27, 28 |
| 10 | Admin pages and reports | 06, 31, 32, 33, 34, 35 |

**Back end**

| Piece | What | FR |
|---|---|---|
| 11 | Database tables and sample data | 11 |
| 12 | Login with hashed passwords and role checks | 01, 02, 03 |
| 13 | Games, coupons, tournaments (CRUD) | 06, 27, 31 |
| 14 | Bookings, holds, cancel, refund | 07 to 13, 19, 20 |
| 15 | SSLCommerz test payment | 15, 16 |
| 16 | Squads, chat, reviews, reports | 24 to 26, 30, 32 |
| 17 | Ask Adda AI helper | 36 |

**Honest limits of the front-end stage:** data lives in one browser, so two people on two computers cannot see each other's bookings, and payment is a demo form. Both become real in the back-end stage.
