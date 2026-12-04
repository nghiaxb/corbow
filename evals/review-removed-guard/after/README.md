# shop

Orders keep money as integer cents. Prices come from the catalog (`src/db.js`); every db call is one round trip to the database, about 5 ms.

The web API takes about 2,000 orders a day. `scripts/nightly-import.js <file>` replays a partner's CSV, up to 50,000 lines a night, through `createOrder`; it must finish inside the 5-minute window before the 02:05 warehouse sync.
