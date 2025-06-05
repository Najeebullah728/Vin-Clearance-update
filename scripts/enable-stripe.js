const mysql = require('mysql2/promise');

async function enableStripe() {
  const connection = await mysql.createConnection({
    host: 'auth-db1449.hstgr.io',
    port: 3306,
    user: 'u444697572_Admin',
    password: 'Alivinclearnce@123!!',
    database: 'u444697572_vin_clearance'
  });

  try {
    console.log('🔄 Enabling Stripe payment gateway...');
    
    // Update Stripe setting to enabled
    await connection.execute(
      'UPDATE admin_settings SET `value` = ?, updatedAt = NOW() WHERE `key` = ?',
      ['true', 'payment.stripe.enabled']
    );
    
    console.log('✅ Stripe payment gateway enabled successfully!');
    
    // Show current settings
    console.log('\n📋 Current payment gateway settings:');
    const [settings] = await connection.execute(
      'SELECT * FROM admin_settings WHERE category = "payment"'
    );
    
    settings.forEach(setting => {
      console.log(`  ${setting.key}: ${setting.value}`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

enableStripe();
