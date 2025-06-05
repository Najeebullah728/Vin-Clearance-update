-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS vin_clearance_db;

-- Use the database
USE vin_clearance_db;

-- Create login table
CREATE TABLE IF NOT EXISTS login (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  pass VARCHAR(255) NOT NULL,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create vin_trx table
CREATE TABLE IF NOT EXISTS vin_trx (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  user_id INT,
  phone VARCHAR(50),
  vin VARCHAR(17),
  country VARCHAR(100),
  pack VARCHAR(100),
  quantity INT,
  amount DECIMAL(10, 2),
  payer VARCHAR(255),
  date DATETIME,
  status VARCHAR(50),
  report_status VARCHAR(50),
  INDEX idx_email (email),
  INDEX idx_vin (vin),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;