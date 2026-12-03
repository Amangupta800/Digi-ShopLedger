# Digi-ShopLedger

ShopLedger is a browser-based checkout for small retail and wholesale shops. It tracks stock, records Khata credit and repayments, and prints GST invoices.

## Run locally

1. Install the dependencies with `npm install`.
2. Start the app with `npm start`.
3. Open [http://localhost:3000](http://localhost:3000).

Run `node --test` for the inventory tests. See [the architecture diagram](docs/architecture.svg) for the module map and checkout flow.

The bundled database contains demo stock and customer accounts. Use a disposable local copy for demonstrations since the app saves checkout and settlement changes to `data/db.json`.

The admin export is disabled by default. Set `SHOPLEDGER_ADMIN_KEY` in the server's environment to enable it.

## License

The ShopLedger application declares the [ISC license](LICENSE). The repository's initial MIT notice is preserved in [LICENSE-MIT](LICENSE-MIT).
