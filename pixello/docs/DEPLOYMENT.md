# Pixello deployment checklist

This is a provider-neutral deployment guide. It does not assume that a hosting account, domain, database or payment merchant account is already configured.

## 1. Required services
- Node.js 20+ runtime for the Express API
- Static hosting for the Vite frontend
- Managed MySQL 8+ database
- Durable file/object storage for uploaded portfolio and verification files
- HTTPS for both frontend and API

## 2. Database
1. Create a production database and a dedicated application user.
2. Apply `database/schema.sql` after reviewing it against the target database. For an existing Pixello database, also apply the numbered SQL files in `database/migrations/`.
3. Use automated backups and test restoration.
4. Restrict network access to the backend host.
5. Do not use development seed data in production.

## 3. Backend environment
Configure these values in the backend hosting provider's secret/environment settings:

- `NODE_ENV=production`
- `PORT` as required by the host
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` — unique random secret, at least 32 characters
- `JWT_REFRESH_SECRET` — different unique random secret, at least 32 characters
- `CORS_ORIGIN` — exact frontend origin(s), comma-separated; do not use `*`
- `UPLOAD_DIR` only when using persistent mounted storage
- `ADMIN_PASSWORD` only when running the administrator seed script

Never commit production secrets or copy a local `.env` file into the repository.

## 4. Frontend
1. Install dependencies in `frontend/`.
2. Set `VITE_API_URL` to the public API base path if it differs from the default `/api`.
3. Run `npm run build`.
4. Publish the generated `dist/` directory.
5. Configure the static host to rewrite SPA routes to `index.html`.

## 5. Upload storage
The default upload middleware writes to a local `uploads/` directory. Many hosting platforms use ephemeral filesystems, so local uploads can disappear on restart or redeploy. Before production, move uploads to durable object storage and serve them through controlled URLs.

## 6. Payments
The current payment endpoint is a demonstration simulator. It must not be represented as a live payment service. For real payments, integrate a provider checkout flow, verify signatures on the server, handle signed webhooks idempotently, and reconcile refunds and payment state.

## 7. Security and operations
- Terminate TLS and redirect HTTP to HTTPS.
- Configure rate limiting at the API edge and on authentication endpoints.
- Keep dependencies patched and review vulnerability reports.
- Configure structured logs, uptime monitoring and error alerts.
- Apply least-privilege database permissions.
- Add a privacy policy, terms, retention policy and support contact before public launch.
- Test backup restoration, upload access and account deactivation.
- Do not expose admin seeding or debug endpoints publicly.

## 8. Release validation
Before a release:
- Run backend `npm test`.
- Run frontend `npm run build`.
- Test registration, login, refresh, logout and role permissions.
- Test booking conflict prevention, availability, cancellations and every state transition.
- Test failed, duplicate and successful simulated payment requests.
- Test messaging with two users and attempt unauthorized conversation access.
- Test review creation, editing and deletion.
- Test admin verification and reporting.
- Verify all tests against a clean production-like MySQL database.
