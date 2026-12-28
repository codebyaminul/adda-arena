# 4. Database

An ERD (entity relationship diagram) shows what we store and how the things connect. It uses the same shapes as GeeksforGeeks, in black and white. It is split into two pictures so each one is easy to explain.

## Reading the shapes

| Shape | Means | Example |
|---|---|---|
| Rectangle | Entity: a thing we store | Booking |
| Oval | Attribute: one detail about it | play_date |
| Oval with underline | Key: the unique id | id |
| Diamond | Relationship between two entities | User **makes** Booking |
| 1, M, N on a line | How many: one or many | One user makes many bookings |

## Part 1: booking and payment

![ERD part 1](erd-1-booking.png)

## Part 2: playing together

![ERD part 2](erd-2-playing.png)

`User`, `Slot`, `Zone` and `Review` appear in both pictures. They are the same entity. The full list of their attributes is in part 1.

## From ERD to tables

The two pictures have 13 entities, but the database has 16 tables. Why?

**A many-to-many diamond becomes its own table.** One booking has many seats, and one seat has many bookings on different days. A single column cannot hold that, so the diamond becomes a table.

| Diamond | Becomes table |
|---|---|
| Booking **contains** Seat (M to N) | booking_seats |
| User **joins** Squad (M to N) | squad_members |
| User **saves** Game (M to N) | wishlist |

A one-to-many diamond needs no table. The "many" side just keeps the id of the "one" side. Example: `bookings.user_id`.

`Team` in the ERD is the table `tournament_teams`.

### Table view

The same design as real tables, with every foreign key. We use this one when we write the SQL.

- **PK** = primary key, the unique id. **FK** = foreign key, an id that points to another table. **UK** = unique, no two rows can have the same value.

![Tables part 1](tables-1-booking.png)

![Tables part 2](tables-2-playing.png)

`reviews.game_id` in the first picture points to `games` in the second.

## What each table is for

| Table | One row is |
|---|---|
| users | One person: player, manager or admin |
| zones | One area of the café and its prices |
| seats | One PC, one PS5 or one squad room, for example "PC-07" |
| slots | One time of day, for example 6 PM to 8 PM |
| games | One game in the library |
| coupons | One promo code |
| bookings | One order: who, which day, which slot, how much |
| booking_seats | One seat inside a booking. This table stops double-booking |
| transactions | One movement of money: a payment or a refund |
| reviews | One review of one completed booking |
| wishlist | One game saved by one player |
| squads | One group for one game, day and slot |
| squad_members | One player in one squad |
| messages | One chat message |
| tournaments | One tournament |
| tournament_teams | One team in one tournament |

## Fixed values (enum)

| Column | Allowed values |
|---|---|
| users.role | player, manager, admin |
| bookings.type | online, walk_in, block |
| bookings.status | pending, confirmed, completed, cancelled |
| transactions.type | payment, refund |
| transactions.method | online, cash |
| transactions.status | pending, success, failed |
| squads.status | open, full, closed |
| tournaments.status | open, finished, cancelled |
| tournament_teams.status | pending, approved, rejected |

## ERD bugs we found and fixed

**1. A cancelled booking blocks the seat forever**
- The obvious rule is: seat + date + slot must be unique.
- Problem: Tanvir books PC-07 for 6 PM and cancels. The old row is still there, so nobody can book PC-07 for 6 PM again.
- Fix: the unique rule is **seat + date + slot + is_active**. An active booking has `is_active = 1`. When it is cancelled we set `is_active = NULL`.
- Why it works: a unique rule ignores rows that contain NULL. So there can be many cancelled rows but only one active row.
- Tested with a small script: a second active booking was refused, and a seat could be booked again after cancelling.

**2. An unpaid booking keeps the seat forever**
- Someone opens the payment page and closes the browser.
- Fix: `hold_until` is 10 minutes after the booking is made. Before showing free seats, the server cancels every pending booking whose `hold_until` has passed.

**3. A walk-in customer has no account**
- `bookings.user_id` cannot be required, because walk-in customers do not log in.
- Fix: `user_id` can be empty. For a walk-in we save `customer_name`.

**4. Old bookings change price when the admin changes a price**
- Fix: the price paid is copied into `booking_seats.price` and `bookings.total`. Later price changes affect only new bookings.

**5. Deleting a game breaks old reviews and squads**
- Fix: "Delete" sets `games.is_active` to 0. The game disappears from the site, but its history stays.

**6. The same date and slot are stored in two tables**
- `play_date` and `slot_id` are in both `bookings` and `booking_seats`. Repeating data is normally bad.
- We keep it on purpose. A unique rule can only use columns from one table, and rule 1 needs them in `booking_seats`.
