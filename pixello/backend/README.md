# Pixello backend

Express API for Pixello. The backend runs on port 5000 by default and exposes routes under `/api`.

## Setup

1. Create the MySQL database using `../database/schema.sql`.
2. Copy `.env.example` to `.env` and configure database credentials, JWT secrets and `CORS_ORIGIN`.
3. Set a unique `ADMIN_PASSWORD` of at least 12 characters before seeding an administrator.
4. Run `npm install`, then `npm run dev`.

## Scripts

- `npm run dev` — start with nodemon
- `npm start` — start production server
- `npm test` — run Node's built-in test suite

## Security and production

Production startup requires separate JWT secrets of at least 32 characters and a non-wildcard `CORS_ORIGIN`. Configure a durable upload store and HTTPS at deployment. Payment records are currently simulated; no real money is transferred.

See the root README and `../docs/DEPLOYMENT.md` for complete instructions.
