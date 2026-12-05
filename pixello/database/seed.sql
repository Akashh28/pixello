-- PIXELLO seed data
-- Note: This file uses placeholder password hashes for reference only
-- Run backend/src/scripts/seed-data.js to seed the database with proper password hashes

-- Create categories
INSERT INTO categories (name, slug, description, image_url, is_active) VALUES
('Photographers', 'photographers', 'Capture moments and stories through photography', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=70', 1),
('Videographers', 'videographers', 'Create cinematic videos and motion content', 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=70', 1),
('Video Editors', 'video-editors', 'Transform raw footage into polished stories', 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=900&q=70', 1),
('Graphic Designers', 'graphic-designers', 'Create visual identities and designs', 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=900&q=70', 1),
('Content Creators', 'content-creators', 'Build engaging digital content', 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=900&q=70', 1),
('Event Filmmakers', 'event-filmmakers', 'Document special moments and events', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=70', 1),
('Animators', 'animators', 'Bring ideas to life with animation', 'https://images.unsplash.com/photo-1594796642885-b1c5c1b6a5f8?auto=format&fit=crop&w=900&q=70', 1),
('Illustrators', 'illustrators', 'Create custom artwork and illustrations', 'https://images.unsplash.com/photo-1542744094-246c8f5c3a9f?auto=format&fit=crop&w=900&q=70', 1);

-- Seed professionals (users should be created via seed-data.js first)
INSERT INTO professional_profiles (user_id, category_id, headline, bio, city, latitude, longitude, years_experience, starting_price, is_verified, rating_avg, review_count, cover_image_url) VALUES
(101, 1, 'Award-winning Wedding Photographer', 'Capturing love stories for over 8 years.', 'Mumbai', 19.0760, 72.8777, 8, 2500, 1, 4.9, 128, 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=900&q=70'),
(102, 2, 'Cinematic Wedding Videographer', 'Turning moments into timeless movies.', 'Bengaluru', 12.9716, 77.5946, 10, 4000, 1, 4.8, 94, 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=70'),
(103, 3, 'Professional Video Editor', 'Polished editing with cinematic flow.', 'Delhi', 28.6139, 77.2090, 6, 1800, 0, 4.7, 61, 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=70'),
(104, 4, 'Award-winning Graphic Designer', 'Branding expert with 7 years experience.', 'Pune', 18.4102, 73.8567, 7, 1500, 1, 5.0, 43, 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=900&q=70'),
(105, 6, 'Experienced Event Filmmaker', 'Documenting life\'s most precious moments.', 'Hyderabad', 17.3850, 78.4867, 9, 6000, 1, 4.6, 37, 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=70'),
(106, 5, 'Creative Content Creator', 'Social media specialist with 5+ years.', 'Chennai', 13.0827, 80.2707, 5, 2200, 1, 4.8, 72, 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=900&q=70'),
(107, 1, 'Adventure & Landscape Photographer', 'Capturing the beauty of nature.', 'Ahmedabad', 23.0225, 72.5714, 5, 2000, 0, 4.7, 55, 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=70'),
(108, 1, 'Commercial Product Photographer', 'Specialized in product and e-commerce.', 'Kolkata', 22.5726, 88.3639, 6, 3000, 1, 4.9, 101, 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=70'),
(109, 7, '2D/3D Animator & Motion Designer', 'Bringing ideas to life with animation.', 'Noida', 28.5350, 77.3910, 5, 3500, 1, 4.8, 89, 'https://images.unsplash.com/photo-1594796642885-b1c5c1b6a5f8?auto=format&fit=crop&w=900&q=70'),
(110, 8, 'Illustrator & Concept Artist', 'Creating custom illustrations.', 'Mumbai', 19.0760, 72.8777, 8, 1800, 1, 4.7, 76, 'https://images.unsplash.com/photo-1542744094-246c8f5c3a9f?auto=format&fit=crop&w=900&q=70');

-- Seed services for each professional
INSERT INTO services (professional_id, title, description, hourly_price, day_price, project_price, is_active) VALUES
(101, 'Wedding Photography Session', '2-3 hour photography session covering key moments', 2500, NULL, NULL, 1),
(101, 'Full Wedding Coverage', '8+ hour wedding day photography with edited gallery', NULL, 15000, NULL, 1),
(102, 'Wedding Videography', 'Same-day edit and highlight reel from wedding footage', 4000, NULL, NULL, 1),
(102, 'Full Wedding Film', 'Professional editing with cinematic storytelling', NULL, 20000, NULL, 1),
(103, 'Video Editing (Basic)', 'Color correction, stabilization, and basic transitions', 500, 2000, NULL, 1),
(103, 'Full Edit Package', 'Complete editing with music, effects, and graphics', NULL, 8000, NULL, 1),
(104, 'Logo Design', 'Brand logo with 2 initial concepts and 2 revisions', 1500, NULL, NULL, 1),
(104, 'Brand Identity Suite', 'Complete branding package including logo, fonts, and colors', NULL, 10000, NULL, 1),
(105, 'Pre-Wedding Shoot', 'Outdoor pre-wedding photography session', 1800, NULL, NULL, 1),
(105, 'Full Event Coverage', 'All-day event filming with highlight reel', NULL, 18000, NULL, 1),
(106, 'Social Media Content', 'Custom content for Instagram, Reels, and Stories', 500, 2000, NULL, 1),
(107, 'Landscape Photography', 'Natural and adventure photography session', 2000, NULL, NULL, 1),
(108, 'Product Photography', 'Studio product shoot with multiple angles', 3000, NULL, NULL, 1);

-- Seed some sample bookings
INSERT INTO bookings (customer_id, professional_id, service_id, booking_type, booking_date, start_time, end_time, location, notes, total_amount, status) VALUES
(1001, 101, 1, 'hourly', '2024-03-15', '10:00:00', '13:00:00', 'Taj Hotel, Mumbai', 'Bridal pre-wedding shoot', 7500, 'completed'),
(1002, 102, 2, 'full_day', '2024-03-20', '09:00:00', '18:00:00', 'Leela Palace, Bengaluru', 'Wedding day coverage', 20000, 'confirmed'),
(1003, 103, 5, 'project', '2024-03-10', NULL, NULL, 'Online', 'Corporate promo video editing', 8000, 'completed'),
(1004, 104, 7, 'project', '2024-03-05', NULL, NULL, 'Online', 'Startup brand identity', 10000, 'completed');

-- Seed some sample reviews
INSERT INTO reviews (booking_id, customer_id, professional_id, rating, comment, is_hidden) VALUES
(1, 1001, 101, 5, 'Amazing photographer! Captured every moment perfectly.', 0),
(2, 1002, 102, 5, 'Incredible wedding film. Every detail was perfect.', 0),
(3, 1003, 103, 4, 'Good editing work, would recommend.', 0),
(4, 1004, 104, 5, 'Excellently delivered our brand identity!', 0);

-- Update payment records for completed bookings
INSERT INTO payments (booking_id, amount, method, status, transaction_ref, paid_at) VALUES
(1, 7500, 'card', 'success', 'txn_1710456789012_abc123', '2024-03-14 15:30:00'),
(2, 20000, 'card', 'success', 'txn_1710812345678_def456', '2024-03-19 10:15:00'),
(3, 8000, 'card', 'success', 'txn_1710123456789_ghi789', '2024-03-09 09:00:00'),
(4, 10000, 'card', 'success', 'txn_1709765432109_jkl012', '2024-03-04 11:45:00');