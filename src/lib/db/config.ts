/**
 * Database configuration
 * This file contains the configuration for the MySQL database connection
 */

// MySQL database configuration
export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vin_clearance_db',
  connectionLimit: 10,
  queueLimit: 0,
  waitForConnections: true
};
