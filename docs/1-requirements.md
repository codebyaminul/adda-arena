# 1. Requirements

Every feature has a number (FR-01, FR-02...). We will write the same number in the code comments, so you can point from a requirement to the exact file.

**Where it came from:** S = supervisor, M = my requirement, T = idea reused from the turf project.

## Who uses the system

| Role | Who |
|---|---|
| Guest | Anyone who is not logged in |
| Player | A customer with an account |
| Manager | Café staff at the front desk |
| Admin | The café owner |

## Functional requirements (what the system does)

### Account

| No. | Requirement | From |
|---|---|---|
| FR-01 | A guest can register and log in with email and password | S |
| FR-02 | Each role sees only its own pages | T |
| FR-03 | Every form is checked in the browser and again on the server | S |

### Games

| No. | Requirement | From |
|---|---|---|
| FR-04 | Anyone can see the game list, search it and open a game's details | M |
| FR-05 | A player can save games to a wishlist | M |
| FR-06 | Admin can add, view, edit and delete games (CRUD) | S, M |

### Booking

| No. | Requirement | From |
|---|---|---|
| FR-07 | Anyone can see free seats by day, time and zone | M |
| FR-08 | Times are grouped as Morning, Afternoon, Evening, Night | T |
| FR-09 | Price depends on day or night, and weekday or weekend (Friday, Saturday) | T |
| FR-10 | A player can book one or more seats for a slot | M |
| FR-11 | Two people can never book the same seat for the same time | T |
| FR-12 | An unpaid booking holds the seat for 10 minutes, then the seat is free again | T |
| FR-13 | A player can see upcoming, past and cancelled bookings | T |
| FR-14 | A player is reminded on the site when a booking starts within 2 hours | M |

### Payment and refund

| No. | Requirement | From |
|---|---|---|
| FR-15 | A player pays online at checkout (SSLCommerz test mode) | S, M |
| FR-16 | Every payment and refund is saved as a transaction | S |
| FR-17 | A player can use a promo code | M |
| FR-18 | A player earns points and can use them for a discount | M |
| FR-19 | A player who cancels before the start time gets 60% back | S, M |
| FR-20 | If the café cancels, the player gets 100% back | new |

### At the café

| No. | Requirement | From |
|---|---|---|
| FR-21 | Each paid booking has a QR code. The manager scans it, or types the booking code, to check in | M |
| FR-22 | A manager can add a walk-in booking paid in cash | T |
| FR-23 | A manager can block a seat, for example when a PC is broken | T |

### Playing together

| No. | Requirement | From |
|---|---|---|
| FR-24 | A player picks a game and slot, and the system puts them with random players who want the same | M |
| FR-25 | Squad members can chat with each other | M |
| FR-26 | A manager can see all squads and close one | M |

### Tournaments and reviews

| No. | Requirement | From |
|---|---|---|
| FR-27 | A manager can add, view, edit and delete tournaments | M |
| FR-28 | A player can register a team. The manager approves or rejects it | T |
| FR-29 | Registration stops when the team limit is reached | T |
| FR-30 | A player can review only after a completed booking, once per booking | M, T |

### Admin

| No. | Requirement | From |
|---|---|---|
| FR-31 | Admin can add, view, edit and delete coupons | M |
| FR-32 | Admin can see daily, weekly and monthly income | M |
| FR-33 | Admin can change zone prices | T |
| FR-34 | Admin can see users and change a role | T |

### PDF and AI

| No. | Requirement | From |
|---|---|---|
| FR-35 | PDFs: booking receipt, refund slip, income report | S |
| FR-36 | "Ask Adda" AI helper: answers questions about prices and refunds, and suggests a game and a free slot | S |

## Non-functional requirements (how well it does it)

| No. | Requirement |
|---|---|
| NFR-01 | Works on phone and computer screens |
| NFR-02 | Passwords are saved as a hash, never as plain text |
| NFR-03 | Secret keys (payment, AI, database) stay on the server and never reach the browser |
| NFR-04 | Error messages say what went wrong and what to do |
| NFR-05 | Simple code with comments, so the developer can explain every file |

## Supervisor checklist

| Supervisor asked for | Covered by |
|---|---|
| CRUD | FR-06, FR-27, FR-31 |
| Transaction and payment | FR-15, FR-16 |
| Validation | FR-03 |
| PDF | FR-35 |
| AI feature | FR-36 |
| Refund policy | FR-19, FR-20 |

## Left out on purpose

- Online payment of tournament entry fees. The team pays at the café desk.
- SMS and email. The reminder shows on the website.
- More than one café branch.
- Matching by skill level. Matching is random, as you asked.
