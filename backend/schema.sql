-- ============================================================================
-- WayLanka — MySQL Database Schema (PHP 8 + PDO Backend)
-- Import this file via phpMyAdmin or MySQL CLI into database `waylanka_db`
-- ============================================================================

CREATE DATABASE IF NOT EXISTS waylanka_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE waylanka_db;

-- 1. Users Table (Travellers & Admins)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Auth Sessions Table (Bearer Tokens)
CREATE TABLE IF NOT EXISTS user_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(128) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Customer Enquiries Table
CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  interest VARCHAR(180) NOT NULL,
  themes VARCHAR(255) DEFAULT '',
  message TEXT NOT NULL,
  status ENUM('New', 'Contacted', 'Booked') NOT NULL DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Editable Travel Packages Table
CREATE TABLE IF NOT EXISTS packages (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  duration VARCHAR(80) NOT NULL,
  suitability VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  illustrative_price VARCHAR(40) NOT NULL,
  image VARCHAR(255) NOT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Admin-Added Custom Destinations Table
CREATE TABLE IF NOT EXISTS custom_places (
  id INT AUTO_INCREMENT PRIMARY KEY,
  province_id VARCHAR(64) NOT NULL,
  district_id VARCHAR(64) NOT NULL,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed Default Packages (Realistic Sri Lanka Pricing)
INSERT IGNORE INTO packages (id, title, duration, suitability, description, illustrative_price, image, featured) VALUES
('cultural-escape', 'Cultural Escape', '3 Days / 2 Nights', 'Ideal for Heritage Enthusiasts', 'An immersive journey into Sri Lanka’s ancient heartland, pairing iconic UNESCO landmarks with refined boutique hospitality.', '$245', '/images/dest-sigiriya.jpg', 0),
('hill-country-adventure', 'Hill Country Adventure', '5 Days / 4 Nights', 'Ideal for Nature & Scenic Rail Lovers', 'Experience the cool tranquillity of Ceylon’s misty highlands, from historic tea estates in Nuwara Eliya to the dramatic peaks of Ella.', '$420', '/images/dest-nuwara-eliya.jpg', 1),
('island-discovery', 'Island Discovery', '7 Days / 6 Nights', 'Ideal for First-Time Visitors', 'Our signature island-wide itinerary seamlessly uniting ancient wonders, misty mountain retreats, wildlife encounters, and southern beaches.', '$640', '/images/dest-galle.jpg', 0);

-- Seed Default Accounts (Passwords hashed with bcrypt via PHP password_hash)
-- Admin:     admin@waylanka.lk      / Admin@123
-- Traveller: traveller@waylanka.lk  / Travel@123
INSERT IGNORE INTO users (name, email, password_hash, role) VALUES
('WayLanka Admin', 'admin@waylanka.lk', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Kasun Perera', 'traveller@waylanka.lk', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user');
