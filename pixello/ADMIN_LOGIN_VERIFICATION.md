# Pixello administrator setup

This document replaces the old default-credential instructions. There is **no safe default admin password**.

## Create an administrator

1. Start MySQL and create the `pixello` database.
2. Apply `pixello/database/schema.sql`.
3. Copy `pixello/backend/.env.example` to `pixello/backend/.env`.
4. Set `ADMIN_PASSWORD` to a unique password with at least 12 characters.
5. From `pixello/backend`, run:

```bash
node src/scripts/seed-admin.js
```

The seed script creates or updates `admin@pixello.com` and does not print the password.

## Start the application

Backend:

```bash
cd pixello/backend
npm install
npm run dev
```

Frontend, in a second terminal:

```bash
cd pixello/frontend
npm install
npm run dev
```

Open `http://localhost:5173` and sign in using `admin@pixello.com` and the password you set in `.env`.

## Admin routes
- `/admin/users`
- `/admin/verifications`
- `/admin/reports`
- `/admin/analytics`

Never publish the administrator password, store it in source control, or reuse it for another service.
