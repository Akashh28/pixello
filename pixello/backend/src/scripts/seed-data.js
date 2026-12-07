/**
 * Database Seed Script
 * Run with: node src/scripts/seed-data.js
 *
 * This script creates the database schema and seeds initial data with proper password hashes.
 */

import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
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

const userPassword = 'password123'; // Default password for regular users
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminPassword || adminPassword.length < 12) {
  throw new Error('Set ADMIN_PASSWORD in backend/.env to a unique password of at least 12 characters.');
}
const saltRounds = 10;

async function seedDatabase() {
  const connection = await mysql.createConnection(config);

  try {
    console.log('🔍 Reading database schema...');

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const projectRoot = path.dirname(path.dirname(path.dirname(__dirname)));

    const schemaPath = path.join(projectRoot, 'database', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('🔨 Creating database schema...');
    await connection.query(schemaSql);
    console.log('✅ Schema created successfully!');

    const userHashedPassword = await bcrypt.hash(userPassword, saltRounds);
    const adminHashedPassword = await bcrypt.hash(adminPassword, saltRounds);

    console.log('🔨 Seeding initial data...');

    // Create categories
    const categories = [
      ['Photographers', 'photographers', 'Capture moments and stories through photography', 1],
      ['Videographers', 'videographers', 'Create cinematic videos and motion content', 1],
      ['Video Editors', 'video-editors', 'Transform raw footage into polished stories', 1],
      ['Graphic Designers', 'graphic-designers', 'Create visual identities and designs', 1],
      ['Content Creators', 'content-creators', 'Build engaging digital content', 1],
      ['Event Filmmakers', 'event-filmmakers', 'Document special moments and events', 1],
      ['Animators', 'animators', 'Bring ideas to life with animation', 1],
      ['Illustrators', 'illustrators', 'Create custom artwork and illustrations', 1]
    ];

    for (const cat of categories) {
      await connection.execute(
        'INSERT INTO categories (name, slug, description, image_url, is_active) VALUES (?, ?, ?, ?, ?)',
        [cat[0], cat[1], cat[2], `https://images.unsplash.com/photo-${Date.now()}?auto=format&fit=crop&w=900&q=70`, cat[3]]
      );
    }
    console.log('   ✓ Categories created');

    // Create admin user - use INSERT ... ON DUPLICATE KEY UPDATE to handle existing admin
    const [adminResult] = await connection.execute(
      'INSERT INTO users (id, email, password_hash, full_name, phone, role, is_active) VALUES (100, ?, ?, ?, ?, ?, 1) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      ['admin@pixello.com', adminHashedPassword, 'Admin User', '+919999999999', 'admin']
    );
    console.log('   ✓ Admin user created');

    // Create customers - let MySQL auto-generate IDs, track them via LAST_INSERT_ID()
    const customers = [
      ['Rajesh Kumar', '+918888888888', 'Mumbai', 'customer1@example.com'],
      ['Priya Sharma', '+917777777777', 'Bengaluru', 'customer2@example.com'],
      ['Amit Patel', '+916666666666', 'Delhi', 'customer3@example.com'],
      ['Neha Verma', '+915555555555', 'Pune', 'customer4@example.com']
    ];

    const customerUserIds = [];
    for (const cust of customers) {
      const [result] = await connection.execute(
        'INSERT INTO users (email, password_hash, full_name, phone, role, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [cust[3], userHashedPassword, cust[0], cust[1], 'customer']
      );
      customerUserIds.push(result.insertId);
      await connection.execute(
        'INSERT INTO customer_profiles (user_id, city) VALUES (?, ?)',
        [result.insertId, cust[2]]
      );
    }
    console.log('   ✓ Customers created');

    // Create professionals
    // Format: [email, name, phone, city, category_id, years_exp, starting_price, is_verified, headline, bio, cover_image_url]
    const professionals = [
      ['photographer@example.com', 'Rahul Sharma', '+914444444444', 'Mumbai', 1, 8, 2500, 1, 'Award-winning Wedding Photographer', 'Capturing love stories for over 8 years.', 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=900&q=70'],
      ['videographer@example.com', 'Sneha Gupta', '+913333333333', 'Bengaluru', 2, 10, 4000, 1, 'Cinematic Wedding Videographer', 'Turning moments into timeless movies.', 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=70'],
      ['videoeditor@example.com', 'Vikram Singh', '+912222222222', 'Delhi', 3, 6, 1800, 0, 'Professional Video Editor', 'Polished editing with cinematic flow.', 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=70'],
      ['designer@example.com', 'Anjali Mehta', '+911111111111', 'Pune', 4, 7, 1500, 1, 'Award-winning Graphic Designer', 'Branding expert with 7 years experience.', 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=900&q=70'],
      ['eventfilmmaker@example.com', 'Dinesh Kumar', '+919998887777', 'Hyderabad', 6, 9, 6000, 1, 'Experienced Event Filmmaker', 'Documenting life\'s most precious moments.', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=70'],
      ['contentcreator@example.com', 'Pooja Patel', '+918887776666', 'Chennai', 5, 5, 2200, 1, 'Creative Content Creator', 'Social media specialist with 5+ years.', 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=900&q=70'],
      ['adventurephoto@example.com', 'Rohan Desai', '+917776665555', 'Ahmedabad', 1, 5, 2000, 0, 'Adventure & Landscape Photographer', 'Capturing the beauty of nature.', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=70'],
      ['productphoto@example.com', 'Maya Joshi', '+916665554444', 'Kolkata', 1, 6, 3000, 1, 'Commercial Product Photographer', 'Specialized in product and e-commerce.', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=70'],
      ['animator@example.com', 'Arjun Reddy', '+915554443333', 'Noida', 7, 5, 3500, 1, '2D/3D Animator & Motion Designer', 'Bringing ideas to life with animation.', 'https://images.unsplash.com/photo-1594796642885-b1c5c1b6a5f8?auto=format&fit=crop&w=900&q=70'],
      ['illustrator@example.com', 'Sonia Roy', '+914443332222', 'Mumbai', 8, 8, 1800, 1, 'Illustrator & Concept Artist', 'Creating custom illustrations.', 'https://images.unsplash.com/photo-1542744094-246c8f5c3a9f?auto=format&fit=crop&w=900&q=70']
    ];

    // Store professional profile IDs mapped by user ID
    const professionalProfileIds = {};

    for (const prof of professionals) {
      // Create user first (let MySQL auto-generate ID)
      const [userResult] = await connection.execute(
        'INSERT INTO users (email, password_hash, full_name, phone, role, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [prof[0], userHashedPassword, prof[1], prof[2], 'professional']
      );
      const userId = userResult.insertId;

      // Create professional profile
      const [profileResult] = await connection.execute(
        'INSERT INTO professional_profiles (user_id, category_id, headline, bio, city, latitude, longitude, years_experience, starting_price, is_verified, rating_avg, review_count, cover_image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [userId, prof[4], prof[8], prof[9], prof[3], 17.3850, 78.4867, prof[5], prof[6], prof[7], 4.8, 50, prof[10]]
      );

      // Store the profile ID for later use
      professionalProfileIds[userId] = profileResult.insertId;
    }
    console.log('   ✓ Professionals created');

    // Create business user
    const [businessResult] = await connection.execute(
      'INSERT INTO users (email, password_hash, full_name, phone, role, is_active) VALUES (?, ?, ?, ?, ?, 1)',
      ['business@example.com', userHashedPassword, 'Tech Solutions Pvt Ltd', '+919998887777', 'business']
    );
    const businessUserId = businessResult.insertId;
    await connection.execute(
      'INSERT INTO business_profiles (user_id, business_name, industry, city) VALUES (?, ?, ?, ?)',
      [businessUserId, 'Tech Solutions Pvt Ltd', 'Technology', 'Hyderabad']
    );
    console.log('   ✓ Business user created');

    // Debug: verify professionalProfileIds
    console.log('   Profile IDs mapping:', professionalProfileIds);

    // Create services for professionals
    // Each service needs to reference a professional profile ID
    // We'll create multiple services per professional

    const serviceDescriptions = [
      { title: 'Wedding Photography Session', description: '2-3 hour photography session covering key moments', hourly: 2500, day: null, project: null },
      { title: 'Full Wedding Coverage', description: '8+ hour wedding day photography with edited gallery', hourly: null, day: 8000, project: null },
      { title: 'Wedding Videography', description: 'Same-day edit and highlight reel from wedding footage', hourly: 4000, day: null, project: null },
      { title: 'Full Wedding Film', description: 'Professional editing with cinematic storytelling', hourly: null, day: null, project: 20000 },
      { title: 'Video Editing Basic', description: 'Color correction, stabilization, and basic transitions', hourly: 500, day: 2000, project: null },
      { title: 'Full Edit Package', description: 'Complete editing with music, effects, and graphics', hourly: null, day: null, project: 8000 },
      { title: 'Logo Design', description: 'Brand logo with 2 initial concepts and 2 revisions', hourly: 1500, day: null, project: null },
      { title: 'Brand Identity Suite', description: 'Complete branding package including logo, fonts, and colors', hourly: null, day: null, project: 10000 },
      { title: 'Pre-Wedding Shoot', description: 'Outdoor pre-wedding photography session', hourly: 1800, day: null, project: null },
      { title: 'Full Event Coverage', description: 'All-day event filming with highlight reel', hourly: null, day: null, project: 18000 },
      { title: 'Social Media Content', description: 'Custom content for Instagram, Reels, and Stories', hourly: 500, day: 2000, project: null },
      { title: 'Landscape Photography', description: 'Natural and adventure photography session', hourly: 2000, day: null, project: null },
      { title: 'Product Photography', description: 'Studio product shoot with multiple angles', hourly: 3000, day: null, project: null }
    ];

    // Map professional user IDs to their profile IDs for services
    // First 4 professionals (user IDs will be sequential from 101+)
    const profUserIds = Object.keys(professionalProfileIds).map(Number).sort((a, b) => a - b);
    const profProfileIdToUserId = {};
    for (const uid of profUserIds) {
      profProfileIdToUserId[professionalProfileIds[uid]] = uid;
    }

    // Track service IDs by professional
    const serviceIdByProfUser = {};

    let serviceIndex = 0;
    for (const uid of profUserIds) {
      const profProfileId = professionalProfileIds[uid];
      const profDesc = serviceDescriptions[serviceIndex];
      if (profDesc) {
        const [result] = await connection.execute(
          'INSERT INTO services (professional_id, title, description, hourly_price, day_price, project_price, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
          [profProfileId, profDesc.title, profDesc.description, profDesc.hourly, profDesc.day, profDesc.project]
        );
        serviceIdByProfUser[uid] = result.insertId;
      }
      serviceIndex++;
    }

    console.log('   ✓ Services created');

    // Create sample bookings
    // customer_user_id, professional_user_id, booking_type, booking_date, start_time, end_time, location, notes, total_amount, status
    const bookings = [
      [customerUserIds[0], profUserIds[0], 'hourly', '2024-03-15', '10:00:00', '13:00:00', 'Taj Hotel, Mumbai', 'Bridal pre-wedding shoot', 7500, 'completed'],
      [customerUserIds[1], profUserIds[1], 'full_day', '2024-03-20', '09:00:00', '18:00:00', 'Leela Palace, Bengaluru', 'Wedding day coverage', 20000, 'confirmed'],
      [customerUserIds[2], profUserIds[2], 'project', '2024-03-10', null, null, 'Online', 'Corporate promo video editing', 8000, 'completed'],
      [customerUserIds[3], profUserIds[3], 'project', '2024-03-05', null, null, 'Online', 'Startup brand identity', 10000, 'completed']
    ];

    for (const bk of bookings) {
      const profProfileId = professionalProfileIds[bk[1]];
      const serviceId = serviceIdByProfUser[bk[1]];

      const [result] = await connection.execute(
        `INSERT INTO bookings (customer_id, professional_id, service_id, booking_type, booking_date, start_time, end_time, location, notes, total_amount, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [bk[0], profProfileId, serviceId, bk[2], bk[3], bk[4], bk[5], bk[6], bk[7], bk[8], bk[9]]
      );

      // Create payment for booking
      await connection.execute(
        'INSERT INTO payments (booking_id, amount, method, status, transaction_ref, paid_at) VALUES (?, ?, ?, ?, ?, ?)',
        [result.insertId, bk[8], 'card', 'success', `txn_${Date.now()}_${result.insertId}`, new Date().toISOString().replace('T', ' ').substring(0, 19)]
      );

      // Create review for completed bookings
      if (bk[9] === 'completed') {
        await connection.execute(
          'INSERT INTO reviews (booking_id, customer_id, professional_id, rating, comment, is_hidden) VALUES (?, ?, ?, ?, ?, ?)',
          [result.insertId, bk[0], profProfileId, 5, 'Excellent service!', 0]
        );
      }
    }
    console.log('   ✓ Bookings and payments created');

    console.log('\n📋 Database seeding complete!');
    console.log(`\n🔐 Default credentials for admin:`);
    console.log(`   Email: admin@pixello.com`);
    console.log(`   Password: ${adminPassword}`);

  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    console.error(error);
  } finally {
    await connection.end();
  }
}

seedDatabase();