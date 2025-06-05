const mysql = require('mysql2/promise');

async function initAdminSettings() {
  const connection = await mysql.createConnection({
    host: 'auth-db1449.hstgr.io',
    port: 3306,
    user: 'u444697572_Admin',
    password: 'Alivinclearnce@123!!',
    database: 'u444697572_vin_clearance'
  });

  try {
    console.log('🔍 Checking admin_settings table...');
    
    // Check if table exists
    const [tables] = await connection.execute('SHOW TABLES LIKE "admin_settings"');
    
    if (tables.length === 0) {
      console.log('📝 Creating admin_settings table...');
      await connection.execute(`
        CREATE TABLE admin_settings (
          id INT AUTO_INCREMENT PRIMARY KEY,
          \`key\` VARCHAR(255) UNIQUE NOT NULL,
          \`value\` TEXT NOT NULL,
          description TEXT,
          category VARCHAR(100) DEFAULT 'general',
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_key (\`key\`),
          INDEX idx_category (category)
        )
      `);
      console.log('✅ admin_settings table created');
    } else {
      console.log('✅ admin_settings table already exists');
    }

    // Check current payment settings
    console.log('\n🔍 Checking current payment gateway settings...');
    const [currentSettings] = await connection.execute(
      'SELECT * FROM admin_settings WHERE category = "payment" OR `key` LIKE "%payment%"'
    );
    
    console.log('Current payment settings:', currentSettings);

    // Initialize default payment gateway settings if they don't exist
    const defaultSettings = [
      {
        key: 'payment.stripe.enabled',
        value: 'true',
        description: 'Enable/disable Stripe payment gateway',
        category: 'payment'
      },
      {
        key: 'payment.authorizenet.enabled',
        value: 'true',
        description: 'Enable/disable Authorize.Net payment gateway',
        category: 'payment'
      }
    ];

    for (const setting of defaultSettings) {
      const [existing] = await connection.execute(
        'SELECT * FROM admin_settings WHERE `key` = ?',
        [setting.key]
      );

      if (existing.length === 0) {
        console.log(`📝 Creating setting: ${setting.key} = ${setting.value}`);
        await connection.execute(
          'INSERT INTO admin_settings (`key`, `value`, description, category, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
          [setting.key, setting.value, setting.description, setting.category]
        );
      } else {
        console.log(`✅ Setting already exists: ${setting.key} = ${existing[0].value}`);
      }
    }

    // Show final settings
    console.log('\n📋 Final payment gateway settings:');
    const [finalSettings] = await connection.execute(
      'SELECT * FROM admin_settings WHERE category = "payment"'
    );
    
    finalSettings.forEach(setting => {
      console.log(`  ${setting.key}: ${setting.value}`);
    });

    console.log('\n🎉 Admin settings initialization completed!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

initAdminSettings();
