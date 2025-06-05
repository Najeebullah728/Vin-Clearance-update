#!/usr/bin/env node

/**
 * Script to create an admin user in the database
 * This script will create an admin user with the credentials from .env file
 */

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createAdminUser() {
  console.log('🔐 Creating Admin User in Database...\n');

  // Database connection configuration
  const dbConfig = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  };

  console.log('📊 Database Configuration:');
  console.log(`Host: ${dbConfig.host}`);
  console.log(`Port: ${dbConfig.port}`);
  console.log(`Database: ${dbConfig.database}`);
  console.log(`User: ${dbConfig.user}\n`);

  let connection;

  try {
    // Connect to database
    console.log('🔌 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database successfully\n');

    // Admin user details from environment variables
    const adminEmail = process.env.ADMIN_EMAIL || 'anassheikh52422@yahooo.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'D9&kLz@7!wXpQ4mR';
    const adminFirstName = 'Anas';
    const adminLastName = 'Sheikh';

    console.log('👤 Admin User Details:');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`Name: ${adminFirstName} ${adminLastName}\n`);

    // Check if admin user already exists
    console.log('🔍 Checking if admin user already exists...');
    const [existingUsers] = await connection.execute(
      'SELECT id, email, isAdmin FROM users WHERE email = ?',
      [adminEmail]
    );

    if (existingUsers.length > 0) {
      const existingUser = existingUsers[0];
      console.log(`⚠️  User with email ${adminEmail} already exists (ID: ${existingUser.id})`);
      
      if (existingUser.isAdmin) {
        console.log('✅ User is already an admin');
        console.log('\n🎉 Admin user setup complete!');
        return;
      } else {
        console.log('🔄 Updating existing user to admin...');
        
        // Hash the new password
        const hashedPassword = await bcrypt.hash(adminPassword, 12);
        
        // Update existing user to admin
        await connection.execute(
          'UPDATE users SET password = ?, firstName = ?, lastName = ?, isAdmin = ?, updatedAt = NOW() WHERE email = ?',
          [hashedPassword, adminFirstName, adminLastName, true, adminEmail]
        );
        
        console.log('✅ Successfully updated user to admin');
        console.log('\n🎉 Admin user setup complete!');
        return;
      }
    }

    // Hash the password
    console.log('🔒 Hashing password...');
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    console.log('✅ Password hashed successfully');

    // Create admin user
    console.log('👤 Creating admin user...');
    const [result] = await connection.execute(
      `INSERT INTO users (email, password, firstName, lastName, isAdmin, country, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [adminEmail, hashedPassword, adminFirstName, adminLastName, true, 'US']
    );

    console.log(`✅ Admin user created successfully with ID: ${result.insertId}`);

    // Verify the admin user was created
    console.log('🔍 Verifying admin user...');
    const [verifyUsers] = await connection.execute(
      'SELECT id, email, firstName, lastName, isAdmin, createdAt FROM users WHERE email = ?',
      [adminEmail]
    );

    if (verifyUsers.length > 0) {
      const adminUser = verifyUsers[0];
      console.log('✅ Admin user verified:');
      console.log(`   ID: ${adminUser.id}`);
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Name: ${adminUser.firstName} ${adminUser.lastName}`);
      console.log(`   Is Admin: ${adminUser.isAdmin ? 'Yes' : 'No'}`);
      console.log(`   Created: ${adminUser.createdAt}`);
    }

    console.log('\n🎉 Admin user created successfully!');
    console.log('\n📝 Admin Login Credentials:');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log('\n🌐 Admin Panel Access:');
    console.log('URL: http://localhost:3000/admin/login');

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Connection refused. Please check:');
      console.error('   - Database server is running');
      console.error('   - Host and port are correct');
      console.error('   - Network connectivity');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Access denied. Please check:');
      console.error('   - Username and password are correct');
      console.error('   - User has proper permissions');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 Database not found. Please check:');
      console.error('   - Database name is correct');
      console.error('   - Database exists');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run the script
if (require.main === module) {
  createAdminUser().catch(console.error);
}

module.exports = { createAdminUser };
