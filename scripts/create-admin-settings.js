const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createAdminSettings() {
  try {
    console.log('🔧 Creating admin_settings table...');
    
    // Create the table using raw SQL
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS admin_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        \`key\` VARCHAR(191) NOT NULL UNIQUE,
        \`value\` TEXT NOT NULL,
        description TEXT NULL,
        category VARCHAR(191) NOT NULL DEFAULT 'general',
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        
        INDEX idx_key (\`key\`),
        INDEX idx_category (category)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    console.log('✅ admin_settings table created successfully');
    
    // Insert default payment gateway settings
    console.log('📝 Inserting default payment gateway settings...');
    
    await prisma.$executeRaw`
      INSERT INTO admin_settings (\`key\`, \`value\`, description, category) VALUES
      ('payment.authorizenet.enabled', 'true', 'Enable or disable Authorize.Net payment gateway', 'payment'),
      ('payment.stripe.enabled', 'true', 'Enable or disable Stripe payment gateway', 'payment')
      ON DUPLICATE KEY UPDATE 
        description = VALUES(description),
        category = VALUES(category),
        updatedAt = CURRENT_TIMESTAMP(3)
    `;
    
    console.log('✅ Default settings inserted successfully');
    
    // Verify the settings using Prisma client
    console.log('📊 Verifying payment settings...');

    try {
      // Use a simple query to check if data exists
      const count = await prisma.$queryRaw`
        SELECT COUNT(*) as count FROM admin_settings WHERE category = 'payment'
      `;
      console.log(`✅ Found ${count[0].count} payment settings in database`);
    } catch (queryError) {
      console.log('⚠️  Could not verify settings, but table and data should be created');
    }
    
    console.log('\n🎉 Admin settings setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error creating admin settings:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createAdminSettings()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
