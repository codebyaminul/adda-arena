# 3. Data flow diagram (DFD)

A DFD shows how **data moves** through the system. It does not show the order of steps or how the code works.

Each level zooms in on the one before it. Level 0 is the whole system. Level 1 opens it up. Level 2 opens up one circle from level 1.

## Reading the shapes

| Shape | Means | Example |
|---|---|---|
| Rectangle | External entity: a person or system outside ours | Player, SSLCommerz |
| Circle | Process: work our system does | 2.0 Booking |
| Arrow | Data flow: data moving, with its name | Cancel request |
| Two lines | Data store: where data is kept | D2 Bookings |
| Dashed circle | A process explained in another diagram | 3.0 Payment |

The same box is sometimes drawn twice, for example Manager in level 1. It is still one manager. Drawing it twice avoids crossing arrows.

## Level 0: the whole system

Also called a context diagram. One circle, and everyone who sends data to it or gets data from it.

![DFD level 0](dfd-level-0.png)

## Level 1: the seven main processes

![DFD level 1](dfd-level-1.png)

| Process | What it does | FR |
|---|---|---|
| 1.0 Account | Register, log in, check the role | 01 to 03 |
| 2.0 Booking | Free seats, hold, confirm, cancel, check in | 07 to 14, 19 to 23 |
| 3.0 Payment and refund | Total, payment, receipt, refund | 15 to 20, 35 |
| 4.0 Squad and chat | Random matching, messages | 24 to 26 |
| 5.0 Tournament | Create, register, approve | 27 to 29 |
| 6.0 Games and reports | Games, coupons, prices, reviews, income | 04 to 06, 30 to 34 |
| 7.0 Ask Adda | AI helper | 36 |

| Data store | Tables inside |
|---|---|
| D1 Users | users |
| D2 Bookings | bookings, booking_seats, seats, slots |
| D3 Transactions | transactions |
| D4 Squads | squads, squad_members, messages |
| D5 Tournaments | tournaments, tournament_teams |
| D6 Games, prices, coupons | games, zones, coupons, wishlist, reviews |

## Level 2: booking

Process 2.0 opened up.

![DFD level 2 booking](dfd-level-2-booking.png)

## Level 2: payment and refund

Process 3.0 opened up. It covers two supervisor requirements: transactions and the refund policy.

![DFD level 2 payment](dfd-level-2-payment.png)

Process 3.4 gives 60% when the player cancels. If the café cancels, it gives 100%.

## Rules we followed

- Every arrow has data in its name, not an action. "Cancel request", not "cancels". In level 1, the short arrows to the data stores have no name because the store's name says what moves.
- Data never goes straight from one store to another, or from one person to another. There is always a process in between.
- **Balancing:** a level 2 diagram uses the same people and data stores as its circle in level 1.
