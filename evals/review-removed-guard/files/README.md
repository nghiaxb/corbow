# shop

Orders keep money as integer cents. Prices come from the catalog (`src/db.js`); every db call is one round trip to the database, about 5 ms.

The web API takes about 2,000 orders a day.
