# Pixello API overview

Base URL in local development: `http://localhost:5000/api`.

Protected endpoints require:

```http
Authorization: Bearer <access-token>
Content-Type: application/json
```

Responses generally use `{ status, data, message }` or `{ success, data, message }`. Use the route/controller response as the source of truth for each endpoint.

## Authentication
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh-token`
- `GET /auth/me`
- `POST /auth/logout`

## Professional discovery and services
- `GET /professionals?category_slug=&city=&min_price=&max_price=&min_rating=&sort=&page=&limit=`
- `GET /professionals/:id`
- `GET /professionals/:id/services`
- `GET /professionals/:id/portfolio`
- `GET /professionals/:id/reviews`
- `POST /professionals/profile` — professional
- `PATCH /professionals/profile` — professional
- `GET /services/:id`
- `POST /services` — professional
- `PATCH /services/:id` — owner professional
- `DELETE /services/:id` — owner professional

Supported search sort values: `rating`, `reviews`, `price_asc`, `price_desc`, `experience`, `newest`.

## Availability
- `GET /availability/:professionalId?date=YYYY-MM-DD` — public schedule lookup
- `GET /availability/my` — professional's schedule
- `POST /availability` — create a time window
- `PATCH /availability/:id` — update or block a time window
- `DELETE /availability/:id` — delete a time window

Dates use `YYYY-MM-DD`; times use `HH:mm` or `HH:mm:ss`. Dates without custom availability entries use the default 09:00–18:00 hourly window.

## Bookings and payments
- `GET /bookings/my`
- `POST /bookings`
- `GET /bookings/:id`
- `PATCH /bookings/:id/status`
- `POST /payments/:bookingId/simulate`
- `GET /payments/my`
- `GET /payments/:id`

Booking creation checks professional availability and conflicting bookings in a transaction. The pending payment row is created in the same transaction. Customer confirmation requires a successful payment record.

**Payments are simulated only.** The simulate endpoint does not call a payment provider or transfer money.

## Reviews, messaging and notifications
- `GET /reviews?professional_id=`
- `GET /reviews/my` — authenticated customer
- `POST /reviews` — completed customer booking
- `PATCH /reviews/:id` — review owner
- `DELETE /reviews/:id` — review owner or admin
- `GET /conversations`
- `GET /conversations/:userId` — find or create a conversation
- `GET /conversations/:conversationId/messages`
- `POST /conversations/:conversationId/messages`
- `POST /conversations/:conversationId/read`
- `GET /notifications`
- `GET /notifications/unread-count`
- `PATCH /notifications/:id/read`
- `PATCH /notifications/mark-all-as-read`

Conversation message endpoints verify that the current user belongs to the conversation.

## Business workspace
- `GET /projects`
- `POST /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id`

These routes require an authenticated business account and enforce ownership through its business profile. `GET /team` currently returns the authenticated business owner only. Team invitations and member management are not enabled yet.

## Admin
Admin-only endpoints are grouped under `/admin`:
- `/admin/users`
- `/admin/verifications`
- `/admin/reports`
- `/admin/analytics`

All access checks must be enforced server-side; frontend route guards are only a user-experience layer.
