-- Vin Clearance MySQL User and Database Setup
-- Run this script as MySQL root user

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS vin_clearance_db;

-- Create user if it doesn't exist
CREATE USER IF NOT EXISTS 'vin_clearance_user'@'localhost' IDENTIFIED BY 'VinClearance2024!';

-- Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON vin_clearance_db.* TO 'vin_clearance_user'@'localhost';

-- Flush privileges to ensure they take effect
FLUSH PRIVILEGES;

-- Show the user was created
SELECT User, Host FROM mysql.user WHERE User = 'vin_clearance_user';

-- Show databases
SHOW DATABASES;

-- Use the database
USE vin_clearance_db;

-- Show current user and database
SELECT USER(), DATABASE();

-- Show tables (should be empty initially)
SHOW TABLES;
