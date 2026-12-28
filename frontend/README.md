# frontend

The website: React, TypeScript and Tailwind CSS. It shows pages and asks the server for data. It never talks to MySQL.

## Folders in `src`

| Folder or file | What is inside |
|---|---|
| `types.ts` | Every thing in the project, described once |
| `styles.css` | Colours, font and corners, set once |
| `routes/` | One file is one page |
| `components/` | Pieces used by the pages |
| `services/` | Getting data, dates and money, PDFs |
| `routeTree.gen.ts` | Made by the router. Never edit it |

## File name to address

| File in `routes` | Address |
|---|---|
| `index.tsx` | `/` |
| `book.tsx` | `/book` |
| `games.index.tsx` | `/games` |
| `games.$gameId.tsx` | `/games/2` (the `$` part changes) |
| `manager.tsx` | the frame around all `/manager/...` pages |
| `__root.tsx` | the frame around every page |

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

## Components, by page

| Page | Components |
|---|---|
| Every page | Header, Footer, Button, Field, Modal, Toast, Notice, Badge, NeedLogin, ReminderBar |
| Home | SlotBoard, HomeSquad, HomeGames, HomeTournaments, RefundCalculator |
| Games | GameRow, SaveButton, Stars, ReviewForm |
| Booking | SlotBoard, SeatPicker, HoldTimer, QrCode, CancelDialog, MoneyTable |
| Squads and tournaments | FindSquad, Chairs, SquadChat, RegisterTeam |
| Front desk | CheckInBox, QrScanner, DeskTable, DeskSeatForm, DeskCancelBox, TeamsBox, TournamentForm |
| Admin | IncomeChart, IncomeTable, ReportFilter, ReportTransactions, GameForm, CouponForm, ZonePriceForm, ConfirmBox |

`npm run build` checks all types and makes the finished website in `dist/`.
