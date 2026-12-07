# Pixello — System architecture

## Overview

Pixello is a modular monolith with a separated single-page frontend, REST API and relational database.

```text
Browser
  React + Vite
  pages → components → context/hooks → Axios API client
                     │ /api/* (JSON + bearer token)
                     ▼
Node.js + Express
  routes → middleware → controllers → models
                     │ mysql2 prepared statements
                     ▼
MySQL 8+
  users, profiles, services, availability, bookings,
  payments, reviews, conversations, messages, notifications
                     │
                     └── uploads/ (local development storage)
```

## Main modules

- Authentication and role access: customer, professional, business and admin
- Professional discovery: categories, city, price, rating, sorting and pagination
- Services and portfolios
- Availability and booking workflow
- Simulated payments
- Reviews and rating aggregation
- Conversations and messages
- Notifications
- Favourites
- Business project management with owner-scoped CRUD
- Admin users, verification, reports and analytics

## Booking lifecycle

```text
pending
  ├── professional → accepted
  ├── professional → rejected
  └── customer → cancelled

accepted
  ├── customer (after successful payment) → confirmed
  └── customer → cancelled

confirmed
  └── professional → in_progress → completed
```

Booking creation locks the professional profile row in a database transaction, checks availability and overlapping bookings, inserts the booking and its pending payment record atomically.

## Security boundaries

- JWT bearer tokens are verified with HS256; protected requests re-read the user record so disabled accounts and role changes take effect.
- Admin routes and professional ownership checks are enforced on the backend.
- Message access requires membership in the conversation.
- User-supplied values are validated and database operations use parameterized queries.
- Production requires separate strong JWT secrets and an explicit CORS origin allowlist.
- Uploads are limited by size and allowed extension/MIME pairs.

## Payments

The current payment implementation is a simulation. A successful demo payment updates a database record and transaction reference but does not call a payment processor or move money. A real gateway integration must add provider checkout, server-side signature verification, webhook handling and refund reconciliation.

## Theme

Dark-only palette:
- Background: `#10090A`
- Card: `#211315`
- Border: `#48272B`
- Accent: `#790B13`
- Primary text: `#FFF0DC`
- Muted text: `#BDA6A0`

## Quality gates

GitHub Actions checks backend syntax, runs unit and MySQL integration tests, and builds the frontend. Manual browser testing is still required. Manual testing against a clean MySQL database is still required for transactional booking, payment and role-based workflows.
