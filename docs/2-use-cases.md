# 2. Use cases

A use case diagram shows **who** uses the system and **what** they can do. It does not show how the code works.

![Use case diagram](use-case-diagram.png)

## How to read it

- **Stick figure (actor):** a person or outside system.
- **Oval (use case):** one thing the actor can do.
- **Line:** this actor does this.
- **Dashed arrow "include":** this step always happens as part of the other. Booking a seat always includes paying.
- **Dashed arrow "extend":** this may happen, but not always. Using a promo code is optional.

SSLCommerz and the AI service are also actors, because they are outside our system and our system talks to them.

## The three main use cases, step by step

### UC-1: Book a seat (FR-07 to FR-12, FR-15)

1. Player picks a day, time, zone and seats.
2. System checks the seats are free and saves a **pending** booking. The seats are held for 10 minutes.
3. Player adds a promo code or points if they want, then pays.
4. SSLCommerz tells our server the payment worked. The server checks this with SSLCommerz.
5. Booking becomes **confirmed**. Player gets a QR code and a PDF receipt.

**What can go wrong**
- Someone else took the seat first: "This seat was just taken. Pick another one."
- No payment in 10 minutes: booking is cancelled and the seats are free again.
- Payment arrives after the 10 minutes: if the seats are still free the booking is confirmed, if not the player gets 100% back.

### UC-2: Cancel and get a refund (FR-19)

1. Player opens My bookings and presses Cancel.
2. System shows the exact amount first: "You paid ৳400. You will get ৳240 back."
3. Player confirms.
4. Booking becomes **cancelled**, the seats are free, and a refund transaction is saved.
5. Player can download the refund slip.

**What can go wrong**
- The slot has already started: the Cancel button is not shown, and the server refuses too.

### UC-3: Find a squad (FR-24, FR-25)

1. Player picks a game, day and slot.
2. System looks for open squads with the same game, day and slot.
3. If there are some, it puts the player in a random one. If not, it starts a new squad.
4. When the squad has enough players it becomes **full**.
5. Members chat and book seats.

**What can go wrong**
- Nobody else is looking yet: "You're first. We'll add players as they join."
