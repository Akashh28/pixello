/**
 * Database Setup Script
 * Run with: node src/scripts/setup-db.js
 *
 * This script creates the database schema and seeds initial data.
 */

import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
  allowPublicKeyRetrieval: true,
};

async function setupDatabase() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('🔍 Reading database schema...');

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const projectRoot = path.dirname(path.dirname(path.dirname(__dirname)));

    const schemaPath = path.join(projectRoot, 'database', 'schema.sql');
    const seedPath = path.join(projectRoot, 'database', 'seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log('🔨 Creating database schema...');
    await connection.query(schemaSql);
    console.log('✅ Schema created successfully!');

    console.log('🔨 Seeding initial data...');
    await connection.query(seedSql);
    console.log('✅ Data seeded successfully!');

    console.log('\n📋 Database setup complete!');

  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

setupDatabase();