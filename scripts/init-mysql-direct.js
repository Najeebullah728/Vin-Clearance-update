/**
 * MySQL Database Initialization Script
 *
 * This script initializes the MySQL database for the Vin Clearance application
 * using direct MySQL queries instead of Prisma.
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

// Database configuration from environment variables
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vin_clearance_db'
};

// Path to the SQL schema file
const schemaPath = path.join(process.cwd(), 'src', 'lib', 'db', 'schema.sql');

/**
 * Read the SQL schema file
 * @returns {string} The SQL schema
 */
function readSchemaFile() {
  try {
    return fs.readFileSync(schemaPath, 'utf8');
  } catch (error) {
    console.error('Error reading schema file:', error);
    process.exit(1);
  }
}

/**
 * Split the SQL schema into individual statements
 * @param {string} schema The SQL schema
 * @returns {string[]} The SQL statements
 */
function splitSqlStatements(schema) {
  // Remove comments and split by semicolons
  const lines = schema.split('\n');
  const cleanedLines = [];

  // Remove comments and empty lines
  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine && !trimmedLine.startsWith('--')) {
      cleanedLines.push(line);
    }
  }

  // Join lines and split by semicolons
  const cleanedSchema = cleanedLines.join('\n');
  return cleanedSchema
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt);
}

/**
 * Execute SQL statements
 * @param {mysql.Connection} connection The MySQL connection
 * @param {string[]} statements The SQL statements to execute
 */
async function executeStatements(connection, statements) {
  for (const statement of statements) {
    if (statement.trim()) {
      try {
        console.log(`Executing: ${statement.substring(0, 50)}${statement.length > 50 ? '...' : ''}`);
        await connection.query(statement);
      } catch (error) {
        console.error(`Error executing statement: ${statement}`);
        console.error(error);
        // Continue with the next statement
      }
    }
  }
}

/**
 * Initialize the MySQL database
 */
async function initializeDatabase() {
  console.log('Starting MySQL database initialization...');

  let connection;

  try {
    // Connect to MySQL server without specifying a database
    connection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    console.log('Connected to MySQL server');

    // Create the database if it doesn't exist
    console.log(`Creating database ${dbConfig.database} if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);

    // Switch to the database
    console.log(`Switching to database ${dbConfig.database}...`);
    await connection.query(`USE ${dbConfig.database}`);

    // Create the login table
    console.log('Creating login table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS login (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        pass VARCHAR(255) NOT NULL,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create the vin_trx table
    console.log('Creating vin_trx table...');
    await connection.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('MySQL database initialization completed successfully!');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the initialization
initializeDatabase();
