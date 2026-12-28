# database

| File | What it does |
|---|---|
| `schema.sql` | Makes the 16 tables. Read this first |
| `sample-data.sql` | Fills them with made-up people, games and prices |
| `.mysql/` | The MySQL program and its data. Not in git |

`backend/scripts/seed.js` runs both files and then adds about a month of sample bookings.

The pictures and the reasons behind the design are in [docs/4-database.md](../docs/4-database.md).
