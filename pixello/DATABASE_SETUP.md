# PIXELLO Database Setup

## Prerequisites

1. MySQL 8.0 or later installed and running
2. Node.js 18+ installed
3. npm dependencies installed

## Database User Setup (if needed)

If MySQL requires a password for the root user or you need to create a dedicated user:

```sql
-- Connect to MySQL as root (often with sudo on Linux or via MySQL Workbench)
-- Create a new user for the project
CREATE USER 'pixello'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON pixello.* TO 'pixello'@'localhost';
FLUSH PRIVILEGES;
```

Update `backend/.env` with the correct credentials:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=pixello
DB_PASSWORD=secure_password
DB_NAME=pixello
```

## Running the Seed Scripts

### Option 1: Fresh Database Setup (Recommended)

Run `seed-data.js` first to create the schema and seed all data:

```bash
cd backend
npm install  # if not already done
node src/scripts/seed-data.js
```

This will:
1. Create all tables from `database/schema.sql`
2. Create the admin user with credentials `admin@pixello.com` / `admin123`
3. Create 4 sample customers with profile data
4. Create 10 professional users with verified profiles
5. Create a business user
6. Create sample services, bookings, payments, and reviews

### Option 2: Admin-only Seeding

If you need to create/verify the admin user separately (database already exists):

```bash
node src/scripts/seed-admin.js
```

This ensures the admin user exists with the correct password from `ADMIN_PASSWORD` env variable.

### Option 2: Manual MySQL Commands

If you prefer to run SQL directly:

```bash
mysql -u root -p < database/schema.sql
```

Then insert users with proper bcrypt hashes using seed-data.js, or manually generate hashes.

## Verifying the Setup

After running the seed script, you should see:

```
🔍 Reading database schema...
🔨 Creating database schema...
✅ Schema created successfully!
🔨 Seeding initial data...
   ✓ Categories created
   ✓ Admin user created
   ✓ Customers created
   ✓ Professionals created
   ✓ Business user created
   ✓ Services created
   ✓ Bookings and payments created

📋 Database seeding complete!

🔐 Default credentials for admin:
   Email: admin@pixello.com
   Password: admin123
```

## Starting the Backend Server

```bash
cd backend
npm run dev
```

The server will start at `http://localhost:5000`

## Accessing Admin Panel

1. Login with `admin@pixello.com` / `admin123`
2. Navigate to `/admin/users` to manage users
3. Navigate to `/admin/verifications` to manage professional verifications

## Troubleshooting

### MySQL Connection Issues
- Ensure MySQL service is running
- Check credentials in `backend/.env`
- Try connecting with: `mysql -u root -p`

### Permission Denied
- Make sure the MySQL user has privileges on the `pixello` database
- Run `FLUSH PRIVILEGES;` in MySQL after granting permissions

### Already Has Admin Error
- The seed script checks for existing admin and won't create duplicates
- To reset: `DELETE FROM users WHERE role = 'admin' AND id = 100;` (then re-run seed)