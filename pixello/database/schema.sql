-- PIXELLO database schema (MySQL 8+)
CREATE DATABASE IF NOT EXISTS pixello CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pixello;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reports, favourites, professional_verifications, notifications, messages, conversations,
  reviews, payments, bookings, availability, portfolios, services, categories,
  business_projects, business_profiles, professional_profiles, customer_profiles, users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(120) NOT NULL,
  phone         VARCHAR(20),
  role          ENUM('customer','professional','business','admin') NOT NULL,
  avatar_url    VARCHAR(255),
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

CREATE TABLE customer_profiles (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id   INT UNSIGNED NOT NULL UNIQUE,
  city      VARCHAR(80),
  latitude  DECIMAL(9,6),
  longitude DECIMAL(9,6),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE business_profiles (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NOT NULL UNIQUE,
  business_name VARCHAR(150) NOT NULL,
  industry      VARCHAR(100),
  website       VARCHAR(255),
  gst_number    VARCHAR(20),
  city          VARCHAR(80),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE business_projects (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  business_profile_id INT UNSIGNED NOT NULL,
  title               VARCHAR(150) NOT NULL,
  description         TEXT,
  budget              DECIMAL(10,2),
  status              ENUM('planning','active','completed','cancelled') NOT NULL DEFAULT 'planning',
  start_date          DATE,
  due_date            DATE,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_business_projects_owner_created (business_profile_id, created_at),
  FOREIGN KEY (business_profile_id) REFERENCES business_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE categories (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80) NOT NULL UNIQUE,
  slug        VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255),
  image_url   VARCHAR(255),
  is_active   TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE professional_profiles (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id           INT UNSIGNED NOT NULL UNIQUE,
  category_id       INT UNSIGNED NOT NULL,
  headline          VARCHAR(150),
  bio               TEXT,
  city              VARCHAR(80) NOT NULL,
  latitude          DECIMAL(9,6),
  longitude         DECIMAL(9,6),
  years_experience  TINYINT UNSIGNED DEFAULT 0,
  starting_price    DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_verified       TINYINT(1) NOT NULL DEFAULT 0,
  rating_avg        DECIMAL(3,2) NOT NULL DEFAULT 0,
  review_count      INT UNSIGNED NOT NULL DEFAULT 0,
  cover_image_url   VARCHAR(255),
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_pro_category (category_id),
  INDEX idx_pro_city (city),
  INDEX idx_pro_rating (rating_avg),
  INDEX idx_pro_price (starting_price),
  INDEX idx_pro_geo (latitude, longitude)
) ENGINE=InnoDB;

CREATE TABLE services (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  professional_id INT UNSIGNED NOT NULL,
  title           VARCHAR(150) NOT NULL,
  description     TEXT,
  hourly_price    DECIMAL(10,2),
  day_price       DECIMAL(10,2),
  project_price   DECIMAL(10,2),
  is_active       TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id) ON DELETE CASCADE,
  INDEX idx_services_pro (professional_id)
) ENGINE=InnoDB;

CREATE TABLE portfolios (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  professional_id INT UNSIGNED NOT NULL,
  media_type      ENUM('image','video','link') NOT NULL,
  media_url       VARCHAR(500) NOT NULL,
  title           VARCHAR(150),
  views           INT UNSIGNED NOT NULL DEFAULT 0,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id) ON DELETE CASCADE,
  INDEX idx_portfolio_pro (professional_id)
) ENGINE=InnoDB;

CREATE TABLE availability (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  professional_id INT UNSIGNED NOT NULL,
  available_date  DATE NOT NULL,
  start_time      TIME NOT NULL DEFAULT '09:00:00',
  end_time        TIME NOT NULL DEFAULT '18:00:00',
  is_available    TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_avail_slot (professional_id, available_date, start_time)
) ENGINE=InnoDB;

CREATE TABLE bookings (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id     INT UNSIGNED NOT NULL,
  professional_id INT UNSIGNED NOT NULL,
  service_id      INT UNSIGNED NOT NULL,
  booking_type    ENUM('hourly','full_day','project') NOT NULL,
  booking_date    DATE NOT NULL,
  start_time      TIME,
  end_time        TIME,
  location        VARCHAR(255),
  notes           TEXT,
  total_amount    DECIMAL(10,2) NOT NULL,
  status          ENUM('pending','accepted','rejected','confirmed','in_progress','completed','cancelled')
                  NOT NULL DEFAULT 'pending',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id),
  FOREIGN KEY (service_id) REFERENCES services(id),
  INDEX idx_booking_conflict (professional_id, booking_date, status),
  INDEX idx_booking_customer (customer_id, status)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id     INT UNSIGNED NOT NULL UNIQUE,
  amount         DECIMAL(10,2) NOT NULL,
  method         ENUM('card','upi','netbanking') NOT NULL,
  status         ENUM('pending','success','failed','refunded') NOT NULL DEFAULT 'pending',
  transaction_ref VARCHAR(64) NOT NULL UNIQUE,   -- simulated
  paid_at        TIMESTAMP NULL,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reviews (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id      INT UNSIGNED NOT NULL UNIQUE,
  customer_id     INT UNSIGNED NOT NULL,
  professional_id INT UNSIGNED NOT NULL,
  rating          TINYINT UNSIGNED NOT NULL,
  comment         TEXT,
  is_hidden       TINYINT(1) NOT NULL DEFAULT 0,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5),
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id),
  INDEX idx_reviews_pro (professional_id)
) ENGINE=InnoDB;

CREATE TABLE conversations (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_a_id  INT UNSIGNED NOT NULL,
  user_b_id  INT UNSIGNED NOT NULL,
  booking_id INT UNSIGNED NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_a_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (user_b_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
  UNIQUE KEY uq_conversation_pair (user_a_id, user_b_id)  -- store the smaller id in user_a_id
) ENGINE=InnoDB;

CREATE TABLE messages (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT UNSIGNED NOT NULL,
  sender_id       INT UNSIGNED NOT NULL,
  body            TEXT NOT NULL,
  is_read         TINYINT(1) NOT NULL DEFAULT 0,
  sent_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_messages_conv (conversation_id, sent_at),
  INDEX idx_messages_unread (conversation_id, is_read)
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  type       ENUM('booking','booking_status','message','verification','system') NOT NULL,
  title      VARCHAR(150) NOT NULL,
  body       VARCHAR(255),
  link       VARCHAR(255),
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user (user_id, is_read)
) ENGINE=InnoDB;

CREATE TABLE professional_verifications (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  professional_id INT UNSIGNED NOT NULL,
  document_url    VARCHAR(255) NOT NULL,
  notes           TEXT,
  status          ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reviewed_by     INT UNSIGNED NULL,
  reviewed_at     TIMESTAMP NULL,
  submitted_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_verif_status (status)
) ENGINE=InnoDB;

CREATE TABLE favourites (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id         INT UNSIGNED NOT NULL,
  professional_id INT UNSIGNED NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (professional_id) REFERENCES professional_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_favourite (user_id, professional_id)
) ENGINE=InnoDB;

CREATE TABLE reports (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reporter_id  INT UNSIGNED NOT NULL,
  target_type  ENUM('user','professional','review','message') NOT NULL,
  target_id    INT UNSIGNED NOT NULL,
  reason       VARCHAR(255) NOT NULL,
  status       ENUM('open','reviewing','resolved','dismissed') NOT NULL DEFAULT 'open',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_reports_status (status)
) ENGINE=InnoDB;
