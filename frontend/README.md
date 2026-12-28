# frontend

The website: React, TypeScript and Tailwind CSS. It shows pages and asks the server for data. It never talks to MySQL.

## Folders in `src`

| Folder or file | What is inside |
|---|---|
| `pages/` | One file is one page |
| `components/` | Pieces used by the pages |
| `services/` | Getting data, dates and money, PDFs |
| `types.ts` | Every thing in the project, described once |
| `styles.css` | Colours, font and corners, set once |
| `main.tsx` | The website starts here |
| `routeTree.gen.ts` | Made by the router. Never edit it |

## Pages: file name to address

The router reads the file names, so the name decides the address.

| Folder | File | Address |
|---|---|---|
| `(home)/` | `index.tsx` | `/` |
| `(account)/` | `login.tsx`, `register.tsx`, `account.tsx`, `wishlist.tsx` | `/login` and so on |
| `(booking)/` | `book.tsx` | `/book` |
| | `checkout.$bookingId.tsx` | `/checkout/12` |
| | `pay.$paymentRef.tsx` | `/pay/...`, the demo payment page |
| | `bookings.index.tsx`, `bookings.$bookingId.tsx` | `/bookings`, `/bookings/12` |
| `games/` | `index.tsx`, `$gameId.tsx` | `/games`, `/games/2` |
| `squads/` | `index.tsx`, `$squadId.tsx` | `/squads`, `/squads/3` |
| `tournaments/` | `index.tsx`, `$tournamentId.tsx` | `/tournaments`, `/tournaments/1` |
| `ask/` | `index.tsx` | `/ask` |
| `manager/` | `index.tsx`, `squads.tsx`, `tournaments.tsx` | `/manager` and so on |
| `admin/` | `index.tsx`, `games.tsx`, `coupons.tsx`, `prices.tsx`, `users.tsx` | `/admin` and so on |

How to read the names:

- **Round brackets**, as in `(booking)`: the folder only keeps files together. It is not part of the address.
- **`$`**: this part changes. `$gameId` can be 1, 2, 3.
- **`index`**: the first page of that folder.
- **`route.tsx`**: the frame around all pages in that folder, such as the menu of the admin dashboard.
- **`__root.tsx`**: the frame around every page: menu, page, footer.

## Components: one folder for each part

| Folder | Files |
|---|---|
| `shared/` | Used on many pages: Header, Footer, Button, Field, Modal, Toast, Notice, Badge, NeedLogin, ReminderBar, and `tabs.ts` for the look of the menu links |
| `home/` | HomeSquad, HomeGames, HomeTournaments, RefundCalculator |
| `games/` | GameRow, SaveButton, Stars, ReviewForm |
| `booking/` | SlotBoard, SeatPicker, HoldTimer, QrCode, CancelDialog, MoneyTable |
| `squads/` | FindSquad, Chairs, SquadChat |
| `tournaments/` | RegisterTeam |
| `manager/` | CheckInBox, QrScanner, DeskTable, DeskSeatForm, DeskCancelBox, TeamsBox, TournamentForm |
| `admin/` | IncomeChart, IncomeTable, ReportFilter, ReportTransactions, GameForm, CouponForm, ZonePriceForm, ConfirmBox |

## Services

| File | What it does |
|---|---|
| `api.ts` | The only file that sends requests to the server |
| `useData.ts` | Loads data and remembers loading and errors |
| `user.tsx` | Who is logged in |
| `format.ts` | ৳, dates and times |
| `checks.ts`, `check-date.ts` | Form checks in the browser |
| `pdf-receipt.ts`, `pdf-report.ts` | PDF files |
| the rest | Small helpers. The first line of each file says what it does |

`npm run build` checks all types and makes the finished website in `dist/`.
