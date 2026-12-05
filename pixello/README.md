# PIXELLO
**Where Creativity Meets Opportunity.** A creative services marketplace for booking photographers, videographers, editors, designers and content creators.

Status: **Phase 1** (architecture, database schema, design system, homepage).

## Run the frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Create the database (MySQL 8+)
```bash
mysql -u root -p < database/schema.sql
```

## Structure
```
pixello/
├─ frontend/   React + Vite + Tailwind (src: components, pages, layouts, hooks, context, services, assets, styles)
├─ backend/    Express API (src: config, controllers, middleware, models, routes, services, utils) + uploads/
├─ database/   schema.sql (seed.sql arrives in a later phase)
└─ docs/       ARCHITECTURE.md
```
Homepage data currently comes from `frontend/src/services/placeholderData.js` and is replaced by API calls in Phase 3.
