# Repository Guidelines

## Project Structure

- `server.js` starts Express, serves `public/`, mounts the API under `/api`, and serves printable invoices. `config.js` holds the port, shop details, GST rates, and coupon definitions.
- `routes/` handles HTTP requests for products, orders, customers, and reports. Keep business rules in `lib/`, including pricing, inventory, Khata balances, and invoice calculations.
- `public/` contains the browser UI in `index.html`, `js/app.js`, and `css/style.css`. See `docs/architecture.svg` for the module map and checkout flow.
- `lib/store.js` reads and rewrites `data/db.json`. The file holds stock, orders, customer accounts, settlements, and audit entries.

## Local Development

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js` on port 3000 by default. For another port, use `PORT=3001 npm start`.
- `node --check routes/orders.js` checks JavaScript syntax without starting the app. There is no separate build step.

## Coding Style

Use two-space indentation, single quotes, semicolons, and camelCase function and variable names. Follow the surrounding CommonJS style with `require()` and `exports`. Keep filenames lowercase and use existing helpers for shared logic. Preserve stored field names such as line-item `id` and `qty`, and product `stock` and `reserved`. No formatter or linter is configured.

## Testing

`npm test` is a placeholder that exits with an error. This checkout has no test framework, test naming convention, or coverage requirement. Use disposable data in a local copy for manual checks. For changes to checkout, verify the order response and saved stock, then exercise cancellation and compare the saved state. For GST or Khata changes, compare invoice and order totals or check the affected customer balance.

## Commits and Pull Requests

Git history is unavailable in this checkout. Use short, imperative commit subjects and keep each change focused. In pull requests, explain the behavior change, link the relevant issue when available, and list verification steps and results. Include screenshots for visible UI changes. Keep real customer records, credentials, and unrelated database changes out of the diff.
