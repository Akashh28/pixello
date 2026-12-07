# PIXELLO – System Architecture (Phase 1)

## 1. Requirements analysis

Pixello supports three account roles: Customer, Professional and Admin. Business accounts and the associated project/team/billing modules are intentionally excluded from the product scope.
| Area | Summary |
|---|---|
| Actors | Customer, Professional, Admin |
| Core flow | Search → pick professional/service → request booking → professional accepts → simulated payment → confirmed → in progress → completed → review |
| Supporting features | Messaging, notifications, favourites, reports, verification, recommendations |
| Non-functional | JWT auth, bcrypt, role-based access, prepared statements, server-side validation, upload validation, responsive + accessible UI |

## 2. Architecture: modular monolith, separated frontend and backend

```
 Browser (React + Vite SPA)
   pages → components → hooks/context → services/api.js (Axios + JWT)
                        │  HTTPS / JSON  (/api/*)
                        ▼
 Express API (Node.js)
   routes → middleware (auth, role, validate, upload) → controllers → services → models
                        │  mysql2 (prepared statements, connection pool)
                        ▼
 MySQL 8  (database/schema.sql)          uploads/  (portfolio + verification files)
```

Backend modules (each = routes + controller + service + model): `auth`, `users`, `professionals`, `services`,
`portfolio`, `availability`, `bookings`, `payments`, `reviews`, `messages`, `notifications`, `favourites`,
`verification`, `reports`, `recommendations`, `admin`.

## 3. Key design decisions
- **Conflict prevention:** booking creation runs in a transaction that locks the professional's rows for that date
  (`SELECT … FOR UPDATE`) and rejects overlaps with bookings in `pending/accepted/confirmed/in_progress`. Index: `idx_booking_conflict`.
- **Booking state machine:** pending → accepted | rejected | cancelled; accepted → confirmed (after payment) | cancelled;
  confirmed → in_progress → completed. Transitions are validated server-side per role.
- **Ratings:** `professional_profiles.rating_avg/review_count` are recalculated when a review is added or hidden.
- **Conversations:** one row per user pair (smaller id stored in `user_a_id`), optionally linked to a booking.
- **Recommendations:** weighted score = category match + distance + budget fit + rating + availability + portfolio relevance,
  with a human-readable "why this matches" string. Built in a later phase.
- **Payments:** simulated; a `transaction_ref` is generated, no real gateway.

## 4. Database overview (16 tables, see `database/schema.sql`)
users 1—1 customer_profiles / professional_profiles;
categories 1—N professional_profiles; professional_profiles 1—N services, portfolios, availability, professional_verifications;
bookings N—1 users(customer), professional_profiles, services; bookings 1—1 payments, 1—1 reviews;
conversations 1—N messages; users 1—N notifications, favourites, reports.

## 5. Design system
| Token | Light | Dark |
|---|---|---|
| Background | #FFFFFF | #111111 |
| Primary text | #171717 | #FFFFFF |
| Secondary text | #737373 | #A3A3A3 |
| Card | #F7F7F7 | #1C1C1C |
| Border | #E5E5E5 | #303030 |
| Accent | #FF385C | #FF385C |

Fonts: Manrope (headings), Inter (body). Colours are CSS variables, mapped to Tailwind (`bg-bg`, `text-ink`, `text-muted`, `bg-card`, `border-line`, `bg-accent`).
Theme class `dark` on `<html>`, saved in `localStorage` key `pixello-theme`, applied before first paint.

## 6. Phase plan
1. Architecture, database, folder structure, frontend setup, design system, homepage  ← this phase
2. Backend foundation + authentication + roles
3. Professionals, categories, search/discovery, favourites (replace placeholder data)
4. Booking workflow, availability, simulated payments
5. Messaging, notifications, reviews
6. Professional / business / admin dashboards, verification, reports
7. Recommendation engine, GPS nearby discovery
8. Seed data, tests, diagrams, API docs, college documentation
