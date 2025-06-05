/**
 * MySQL Database Initialization Script
 *
 * This script initializes the MySQL database for the Vin Clearance application.
 * It performs the following tasks:
 * 1. Creates the database if it doesn't exist
 * 2. Generates the Prisma client
 * 3. Pushes the schema to the database
 * 4. Seeds the database with initial data
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

// Database configuration from environment variables
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vin_clearance_db'
};

// Paths
const schemaPath = path.join(process.cwd(), 'prisma', 'schema.prisma');
const sqliteSchemaPath = path.join(process.cwd(), 'prisma', 'schema.sqlite.prisma');
const backupSchemaPath = path.join(process.cwd(), 'prisma', 'schema.mysql.prisma.bak');
const sqlSchemaPath = path.join(process.cwd(), 'src', 'lib', 'db', 'schema.sql');

/**
 * Create the database if it doesn't exist
 */
async function createDatabase() {
  console.log('Checking database connection...');

  try {
    // Connect to MySQL server without specifying a database
    const connection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    console.log('Connected to MySQL server');

    // Create the database if it doesn't exist
    console.log(`Creating database ${dbConfig.database} if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);

    // Close the connection
    await connection.end();

    console.log(`Database ${dbConfig.database} is ready`);
    return true;
  } catch (error) {
    console.error('Error connecting to MySQL server:', error);
    return false;
  }
}

/**
 * Generate the Prisma client
 */
function generatePrismaClient() {
  console.log('Generating Prisma client...');
  try {
    execSync('npx prisma generate', { stdio: 'inherit' });
    return true;
  } catch (error) {
    console.error('Error generating Prisma client:', error);
    return false;
  }
}

/**
 * Push the schema to the database
 */
function pushSchemaToDatabase() {
  console.log('Pushing schema to MySQL database...');
  try {
    execSync('npx prisma db push', { stdio: 'inherit' });
    return true;
  } catch (error) {
    console.error('Error pushing schema to database:', error);
    return false;
  }
}

/**
 * Seed the database with initial data
 */
function seedDatabase() {
  console.log('Seeding the database...');
  try {
    execSync('npx prisma db seed', { stdio: 'inherit' });
    return true;
  } catch (error) {
    console.error('Error seeding database:', error);
    return false;
  }
}

/**
 * Create a .env file with the DATABASE_URL if it doesn't exist
 */
function createEnvFile() {
  const envPath = path.join(process.cwd(), '.env');

  // Check if .env file exists
  if (!fs.existsSync(envPath)) {
    console.log('Creating .env file with DATABASE_URL...');

    // Create the DATABASE_URL
    const databaseUrl = `mysql://${dbConfig.user}:${encodeURIComponent(dbConfig.password)}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`;

    // Write to .env file
    fs.writeFileSync(envPath, `DATABASE_URL="${databaseUrl}"\n`);
    console.log('.env file created successfully');
  } else {
    console.log('.env file already exists');
  }
}

/**
 * Main function to initialize the database
 */
async function initializeDatabase() {
  console.log('Starting MySQL database initialization...');

  // Create the database if it doesn't exist
  const dbCreated = await createDatabase();
  if (!dbCreated) {
    console.error('Failed to create database. Exiting...');
    process.exit(1);
  }

  // Create .env file with DATABASE_URL if it doesn't exist
  createEnvFile();

  // Generate Prisma client
  const clientGenerated = generatePrismaClient();
  if (!clientGenerated) {
    console.error('Failed to generate Prisma client. Exiting...');
    process.exit(1);
  }

  // Push schema to database
  const schemaPushed = pushSchemaToDatabase();
  if (!schemaPushed) {
    console.error('Failed to push schema to database. Exiting...');
    process.exit(1);
  }

  // Seed the database
  const dbSeeded = seedDatabase();
  if (!dbSeeded) {
    console.warn('Failed to seed database. Continuing anyway...');
  }

  console.log('MySQL database initialization completed successfully!');
}

// Run the initialization
initializeDatabase().catch(error => {
  console.error('Database initialization failed:', error);
  process.exit(1);
});
