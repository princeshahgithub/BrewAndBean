# BrewAndBean — Online Ordering System

React and Vite client with an Express and MongoDB server. Home, Menu with 18 seeded items, cart and checkout, table reservations, reviews, About Us, and a staff Admin page at `#admin`.

Warm cafe UI preserved: cream `#fff6ee`, orange `#ff6b35`, amber `#ffb347`, brown `#3b2a1a`.

## Run

Server:

```sh
cd server
npm install
ADMIN_PASSWORD="choose-a-long-password" npm start
```

Client, in a second terminal:

```sh
cd client
npm install
npm run dev
```

Open the Vite address it prints. The client proxies `/api` to the server on port 5000.

Production build:

```sh
cd client
npm run build
cd ../server
ADMIN_PASSWORD="choose-a-long-password" npm start
```

The server then serves the built client from `client/dist` on port 5000.

## Configuration

Server environment, see `server/.env.example`:

- `ADMIN_PASSWORD` — required for Admin, at least 12 characters. There is no default password. Admin stays disabled until it is set.
- `MONGO_URI` — MongoDB connection string. Defaults to a local `brewandbean` database. If MongoDB is unreachable the server falls back to in-memory sample data, which resets on restart.
- `PORT` — defaults to 5000.

Client environment, see `client/.env.example`:

- `VITE_CAFE_UPI_ID` — optional UPI ID shown at checkout for manual payment. Unset means UPI is shown as not configured.

## Tests

```sh
cd server
npm test
npm run test:api
```

`npm test` runs offline validation tests. `npm run test:api` runs the API against in-memory data, no MongoDB needed.

## How ordering and booking work

- The browser sends only menu item IDs and quantities. The server recomputes names, prices, subtotal, 5% GST, and grand total from menu data.
- Payment is recorded as `Unverified`. UPI, Card, and Cash are confirmed by staff at the counter; there is no payment gateway and no card details are collected.
- A reservation returns a booking token, kept in the browser. Cancelling or deleting a booking needs that token or the admin password. Mobile lookup returns masked name and mobile.
- A review must belong to a real order, one review per order, and the reviewer name comes from the order.

## Limitations

- One shared admin password, no staff accounts.
- No payment gateway, delivery tracking, or user accounts.
- Menu and seating images load from Pexels.
- Capacity conflicts between reservations are not checked.

## Live demo

GitHub Pages demo: https://princeshahgithub.github.io/BrewAndBean/

The demo in `docs/` is a static sample recreation preserving the BrewAndBean UI. Menu, cart, checkout, table reservations, reviews, About Us, and sample Admin work in the browser session. Express, MongoDB, real orders, real bookings, and payment processing do not run on GitHub Pages. UPI is not configured in the demo, Card and Cash are counter payment only, and payment status stays `Unverified`. There is no default admin password.

Validate the demo:

```sh
node tools/validate-demo.mjs
```
