/**
 * Admin Seeding Script
 * Run with: node src/scripts/seed-admin.js
 *
 * This script creates a default admin user in the database.
 * The admin user cannot be registered through the normal registration flow.
 */

import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pixello',
};

async function createAdminUser() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('🔍 Connecting to database...');

    // Never seed a known default administrator password.
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 12) {
      throw new Error('Set ADMIN_PASSWORD in backend/.env to a unique password of at least 12 characters.');
    }
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert admin user with specific ID (upsert)
    const [result] = await connection.execute(
      'INSERT INTO users (id, full_name, email, password_hash, phone, role, is_active, created_at) VALUES (100, ?, ?, ?, ?, ?, 1, NOW()) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      [
        'Admin User',
        'admin@pixello.com',
        hashedPassword,
        '+919999999999',
        'admin'
      ]
    );

    console.log('✅ Admin user created/updated successfully!');
    console.log(`   Email: admin@pixello.com`);
    console.log(`   User ID: 100`);

    // Verify user was created
    const [users] = await connection.execute(
      'SELECT id, full_name, email, role, is_active FROM users WHERE id = 100'
    );

    console.log('\n📋 User details:');
    console.table(users[0]);

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    console.error('Make sure you have run the database migrations first.');
  } finally {
    await connection.end();
  }
}

// Run the seeding script
createAdminUser();