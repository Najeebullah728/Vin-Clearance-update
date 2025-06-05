const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Clean up any existing report types that are not from the pricing page
    console.log('🧹 Cleaning up legacy report types...');
    const legacyReportTypes = await prisma.reportType.findMany({
      where: {
        code: {
          notIn: ['basic_us', 'premium_us', 'basic_ca', 'premium_ca']
        }
      }
    });

    if (legacyReportTypes.length > 0) {
      console.log(`Found ${legacyReportTypes.length} legacy report types to remove:`);
      legacyReportTypes.forEach(rt => {
        console.log(`  - ${rt.code}: ${rt.name} (${rt.price} ${rt.currency})`);
      });

      // Delete legacy report types
      await prisma.reportType.deleteMany({
        where: {
          code: {
            notIn: ['basic_us', 'premium_us', 'basic_ca', 'premium_ca']
          }
        }
      });
      console.log('✅ Legacy report types removed');
    } else {
      console.log('✅ No legacy report types found');
    }

    // Create only the 4 report types from the actual pricing page
    console.log('📊 Creating report types from pricing page data...');
    const reportTypes = await Promise.all([
      // US Basic Plan
      prisma.reportType.upsert({
        where: { code: 'basic_us' },
        update: {},
        create: {
          name: 'Basic',
          code: 'basic_us',
          description: 'Essential vehicle history information',
          price: 39.80,
          currency: 'USD',
          country: 'US',
          features: JSON.stringify([
            'Title Information',
            'Accident History',
            'Odometer Readings',
            'Previous Owners',
            'Service Records'
          ]),
          isActive: true,
        },
      }),
      // US Premium Plan (Most Popular)
      prisma.reportType.upsert({
        where: { code: 'premium_us' },
        update: {},
        create: {
          name: 'Premium',
          code: 'premium_us',
          description: 'Complete vehicle history with additional insights',
          price: 49.30,
          currency: 'USD',
          country: 'US',
          features: JSON.stringify([
            'Title Information',
            'Accident History',
            'Odometer Readings',
            'Previous Owners',
            'Service Records',
            'Auction Photos',
            'Market Value Analysis',
            'Vehicle Specifications',
            '24/7 Customer Support'
          ]),
          isActive: true,
        },
      }),
      // Canada Basic Plan
      prisma.reportType.upsert({
        where: { code: 'basic_ca' },
        update: {},
        create: {
          name: 'Basic',
          code: 'basic_ca',
          description: 'Essential vehicle history information',
          price: 39.80,
          currency: 'CAD',
          country: 'CA',
          features: JSON.stringify([
            'Title Information',
            'Accident History',
            'Odometer Readings',
            'Previous Owners',
            'Service Records'
          ]),
          isActive: true,
        },
      }),
      // Canada Premium Plan (Most Popular)
      prisma.reportType.upsert({
        where: { code: 'premium_ca' },
        update: {},
        create: {
          name: 'Premium',
          code: 'premium_ca',
          description: 'Complete vehicle history with additional insights',
          price: 49.30,
          currency: 'CAD',
          country: 'CA',
          features: JSON.stringify([
            'Title Information',
            'Accident History',
            'Odometer Readings',
            'Previous Owners',
            'Service Records',
            'Auction Photos',
            'Market Value Analysis',
            'Vehicle Specifications',
            '24/7 Customer Support'
          ]),
          isActive: true,
        },
      }),
    ]);

    console.log(`✅ Created ${reportTypes.length} report types`);

    // Create admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('D9&kLz@7!wXpQ4mR', 12);

    const adminUser = await prisma.user.upsert({
      where: { email: 'anassheikh52422@yahooo.com' },
      update: {},
      create: {
        email: 'anassheikh52422@yahooo.com',
        password: hashedPassword,
        firstName: 'Anas',
        lastName: 'Sheikh',
        isAdmin: true,
        country: 'US',
      },
    });

    console.log('✅ Created admin user');

    // Production seed - no sample users created
    console.log('👥 Production database ready - no sample users created');

    // Production seed - no sample vehicle reports created
    console.log('🚗 Production database ready - no sample vehicle reports created');

    // Production seed - no sample payments created
    console.log('💳 Production database ready - no sample payments created');

    // Production seed - no sample VIN transactions created
    console.log('🔢 Production database ready - no sample VIN transactions created');

    // Create welcome notification for admin
    console.log('🔔 Creating admin welcome notification...');
    const notifications = await Promise.all([
      prisma.notification.create({
        data: {
          userId: adminUser.id,
          title: 'Welcome to Vin Clearance',
          message: 'Your admin account has been set up successfully. You can now manage reports and users.',
          type: 'success',
          isRead: false,
        },
      }),
    ]);

    console.log(`✅ Created ${notifications.length} admin notification`);

    // Production seed - no sample admin logs created
    console.log('📝 Production database ready - no sample admin logs created');

    console.log('\n🎉 Production database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Report Types: ${reportTypes.length}`);
    console.log(`- Admin User: 1`);
    console.log(`- Admin Notifications: ${notifications.length}`);
    console.log('\n🔑 Admin Credentials:');
    console.log('Email: anassheikh52422@yahooo.com');
    console.log('Password: D9&kLz@7!wXpQ4mR');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
