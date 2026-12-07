# Pixello — Creative Services Marketplace

Pixello is a full-stack marketplace that connects customers with photographers, videographers, video editors, graphic designers and other creative professionals.

The project is built as a modular React + Express application with MySQL persistence. It is being developed as a VTU engineering mini project and as a portfolio project.

## Features

### Customer
- Browse professionals by category and city.
- Filter by price and minimum rating; sort by rating, reviews, price, experience or newest.
- View professional profiles, services and portfolios.
- Request hourly, daily or project bookings.
- View booking status and payment status.
- Make demo payments, message professionals and review completed bookings.
- Save favourite professionals and receive notifications.

### Professional
- Create and manage a professional profile and services.
- Manage custom availability windows and blocked dates.
- Accept or reject booking requests.
- Start and complete confirmed work.
- Message customers and receive booking/payment notifications.
- Track bookings and ratings.

### Business
- Create and manage projects with budgets, dates and project status.
- Business team invitations are not enabled yet; the team page currently shows the business owner only.

### Admin
- Manage users and professional verification requests.
- Moderate reports and reviews.
- View database-backed platform analytics and reporting.
- Export reports as JSON.

### Important payment note
The current payment flow is **simulated**. It records a successful demo transaction in the database but does not charge a card, process UPI, or transfer money. A real payment gateway such as Razorpay requires merchant credentials, server-side signature verification and a separate production integration.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Framer Motion |
| Backend | Node.js 20+, Express 4, ES modules |
| Database | MySQL 8+, mysql2 |
| Authentication | JWT access/refresh tokens, bcrypt |
| Uploads | Multer, Sharp |
| Validation | express-validator |
| CI | GitHub Actions, Node test runner, Vite production build |

## Repository structure

```text
.
├── .github/workflows/ci.yml
├── pixello/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   ├── scripts/
│   │   │   └── utils/
│   │   └── .env.example
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── docs/
│   └── frontend/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── layouts/
│       │   ├── pages/
│       │   ├── services/
│       │   └── styles/
│       └── .env.example
└── README.md
```

## Local setup

### Prerequisites
- Node.js 20 or later and npm
- MySQL 8 or later
- Git

### 1. Create the database

From the repository root:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS pixello CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p pixello < pixello/database/schema.sql
```

For a development database with sample users, professionals, services and bookings, use the seed script described below instead of the schema-only command. Run it against a fresh local database; it applies the schema and inserts demo records.

### 2. Configure and start the backend

PowerShell:

```powershell
cd pixello/backend
Copy-Item .env.example .env
```

Linux/macOS:

```bash
cd pixello/backend
cp .env.example .env
```

Edit `.env` and set your MySQL credentials. Set `ADMIN_PASSWORD` to a unique password of at least 12 characters before running an admin seed script.

Install and start:

```bash
npm install
npm run dev
```

The API runs at `http://localhost:5000`; API routes are under `/api`.

To create the admin account after the schema exists:

```bash
node src/scripts/seed-admin.js
```

To create a development database and seed demo records in one step, configure `.env` first and run this script against a fresh local database:

```bash
node src/scripts/seed-data.js
```

The script applies the schema and inserts sample data. Do not run it repeatedly against a database that already contains the sample records.

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd pixello/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the backend.

## Environment variables

The backend template is `pixello/backend/.env.example`. Important values:

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` and `JWT_REFRESH_SECRET` — use different random secrets of at least 32 characters in production
- `CORS_ORIGIN` — the exact frontend origin(s), comma-separated in production
- `PORT`, `NODE_ENV`, `UPLOAD_DIR`, `ADMIN_PASSWORD`

Never commit `.env` files or real credentials.

## Checks

Backend syntax check and tests:

```bash
cd pixello/backend
npm run check
npm test
```

Frontend production build:

```bash
cd pixello/frontend
npm run build
```

GitHub Actions checks backend syntax, runs unit and MySQL integration tests, and builds the frontend on pull requests and pushes to `main`.

## Design

Pixello uses a dark burgundy and warm-cream theme:
- Background: `#10090A`
- Card: `#211315`
- Accent: `#790B13`
- Primary text: `#FFF0DC`

## Production considerations

Before public deployment:
1. Use strong production JWT secrets and an explicit CORS allowlist.
2. Use managed MySQL with backups and least-privilege database credentials.
3. Store uploads in durable object storage; the local `uploads/` directory is not suitable for ephemeral hosting.
4. Add HTTPS, monitoring, rate limiting and database-backed integration tests.
5. Integrate and verify a real payment gateway if actual payments are required.
6. Test the complete booking lifecycle against a clean database.

See [Deployment guide](pixello/docs/DEPLOYMENT.md) and [Architecture](pixello/docs/ARCHITECTURE.md).
