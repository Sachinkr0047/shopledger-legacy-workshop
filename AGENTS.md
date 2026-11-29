# ShopLedger Repository Guide

## Verified technology stack

- The server is JavaScript running on Node.js.
- The HTTP application uses Express 4 and `body-parser` for JSON request bodies.
- The browser UI uses HTML, CSS, and plain JavaScript.
- Application records are read from and written to `data/db.json` by `lib/store.js`.
- Automated tests use Node.js's built-in test runner (`node:test`) and assertions (`node:assert/strict`).

## Project map

- `server.js` creates the Express app, serves `public/`, mounts API routers under `/api`, and serves printable order invoices at `/orders/:id/invoice`.
- `config.js` provides the port, shop details, tax settings, inventory defaults, coupon definitions, and admin key.
- `routes/` contains the HTTP handlers:
  - `products.js` serves product and coupon data.
  - `orders.js` handles order listing, creation, lookup, and cancellation.
  - `customers.js` serves customer and settlement data and records settlements.
  - `reports.js` serves dashboard and GST reconciliation data, pricing previews, and admin export.
- `lib/` contains shared application logic:
  - `store.js` reads and writes the JSON data file and appends audit entries.
  - `inventory.js`, `orders.js`, and `ledger.js` implement stock, order, and customer credit behavior.
  - `pricing.js`, `tax.js`, and `coupons.js` calculate prices, tax, and discounts.
  - `reports.js` builds dashboard and reconciliation results.
  - `invoice.js` calculates and renders printable invoices.
  - `dates.js` contains date helpers.
- `public/` contains `index.html`, `css/style.css`, and `js/app.js` for the browser interface.
- `data/db.json` contains the application's products, orders, customers, settlements, ID counters, and audit log.
- `test/` contains automated tests using Node's built-in test runner.

## Commands

- `npm install` installs the dependencies listed in `package.json`.
- `npm start` runs `node server.js`; the server uses `PORT` when set and otherwise listens on port 3000.
- `npm test` runs `node --test`.

## Working rules

- Read the existing code before making changes.
- Write characterization tests before changing behavior.
- Make the smallest possible fix.
- Change only the module or modules relevant to the assigned issue.
- Never run tests against or modify `data/db.json`.
- Do not add dependencies without approval.
