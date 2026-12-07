# Pixello Improvement Roadmap

This roadmap is based on a review of the current `main` branch. It is an implementation plan, not a claim that every item has already been fixed or tested.

## Current foundation

Pixello already contains a React/Vite frontend, an Express/MySQL API, role-aware routes, authentication middleware, booking and simulated-payment flows, professional availability, favourites, reviews, messaging, notifications, reports, admin tools, uploads, and a dark burgundy visual theme.

The existing project should be improved incrementally. Do not replace working modules or reset the database as part of routine improvements.

## Findings confirmed in the current source

1. **Dashboard data is mostly placeholder data.** `frontend/src/pages/Dashboard.jsx` loads the profile but sets role statistics from zero-valued fallback objects. `recentActivity` is initialized as an empty array and is not populated in the reviewed data-loading function. Dashboard metrics and activity therefore need real API-backed data.
2. **Some visible routes are placeholders.** `/terms` and `/privacy` render `ComingSoon`. The dashboard quick action for business users links to `/dashboard/projects/new`, while the current route table does not define that route. The generic catch-all also renders a coming-soon page instead of a useful not-found page.
3. **The payment flow is simulated.** The current payment controller completes a simulated transaction in the database. This is suitable for a demo, but it is not a real payment collection or gateway verification flow.
4. **Upload validation needs hardening.** The upload middleware checks filename extension and the client-provided MIME type. Add content-signature checks, safer file handling, and cleanup for failed processing paths before treating uploads as production-ready.
5. **Backend tests are not yet a complete quality gate.** The backend exposes a Node test command, but the project still needs systematic tests for authentication, role boundaries, booking conflicts, payment idempotency, ownership checks, uploads, and admin-only operations. The frontend package currently exposes a build script but no automated test script.
6. **Production readiness needs verification.** Environment configuration, CORS, error handling, database startup behavior, deployment configuration, logging, backups, and monitoring should be reviewed against the intended hosting environment.

## Implementation phases

### Phase 1 — Reliability and security
- Review every route/controller pair for authentication, role checks, ownership checks, validation, pagination limits, and safe state transitions.
- Fix confirmed authorization and data-integrity defects.
- Harden upload validation and cleanup.
- Make database startup failures explicit and add a readiness health check.
- Add automated backend tests for critical workflows and frontend build verification.
- Keep secrets out of source control and document environment variables.

### Phase 2 — Complete customer and professional workflows
- Verify customer registration, login, profile editing, discovery, favourites, booking, cancellation, payment status, messaging, and reviews.
- Verify professional onboarding, service management, availability, portfolio management, booking decisions, and profile visibility.
- Add clear empty, loading, success, and failure states.
- Ensure all dashboard links lead to implemented routes.

### Phase 3 — Real dashboards and administration
- Replace placeholder dashboard metrics with database-backed aggregates.
- Populate recent activity from real events.
- Complete admin user, verification, report, and analytics workflows.
- Add pagination and filters where lists can grow.

### Phase 4 — Marketplace quality
- Improve search, filtering, sorting, and service discovery.
- Improve professional portfolio presentation and review trust signals.
- Add robust availability and rescheduling rules.
- Improve responsive layouts and accessibility while preserving the dark burgundy/cream theme.

### Phase 5 — Production integrations
- Integrate a real payment provider only after provider credentials and webhook configuration are available. Verify signatures server-side; never trust frontend payment-success claims.
- Configure production hosting, database backups, HTTPS, logging, monitoring, and deployment secrets.
- Add production smoke tests and a release checklist.

## External inputs required for production

- Payment gateway account and test/live credentials (for example, Razorpay), plus a publicly reachable webhook URL.
- Hosting provider and production database details.
- Domain name and any email/SMS provider credentials if transactional notifications are required.

Do not commit credentials to GitHub. Use environment variables or the hosting provider's secret manager.

## Definition of done

A phase is complete only when the relevant code is reviewed, automated checks pass, the affected user roles are exercised, and no unverified production integration is presented as working. Changes should be delivered in focused pull requests so they can be reviewed and rolled back independently.
