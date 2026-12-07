# Pixello database setup

## Requirements
- MySQL 8+
- A database account with permission to create tables and indexes
- Node.js 20+ for the API and seed scripts

## Create the database

From the repository root:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS pixello CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p pixello < pixello/database/schema.sql
```

For a development database with sample users and services, run `node src/scripts/seed-data.js` from `pixello/backend` after configuring `.env`. That script applies the schema and inserts sample records; use it on a fresh local database, not after manually loading the same sample records.

## Backend connection

Copy `pixello/backend/.env.example` to `pixello/backend/.env` and set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.

For a dedicated local database user:

```sql
CREATE USER 'pixello_app'@'localhost' IDENTIFIED BY 'use-a-unique-local-password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
ON pixello.* TO 'pixello_app'@'localhost';
FLUSH PRIVILEGES;
```

Use a separate least-privilege account for production and never commit credentials.

## Administrator account

Set `ADMIN_PASSWORD` in the backend `.env` to a unique password of at least 12 characters, then run:

```bash
cd pixello/backend
node src/scripts/seed-admin.js
```

The seed script intentionally has no default admin password.

## Existing database migrations
For an existing Pixello database that already has the base schema, apply migrations in order. Current migration:

```bash
mysql -u root -p pixello < pixello/database/migrations/001_business_projects.sql
```

## Notes
- Run schema changes against a backup before updating an existing database.
- `seed.sql` is development sample data, not production data.
- Payment records are simulated.
