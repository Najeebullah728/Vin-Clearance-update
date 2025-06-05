import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data - wrapped in try/catch to handle case when tables don't exist yet
  try {
    await prisma.adminLog.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.vehicleReport.deleteMany();
    await prisma.reportType.deleteMany();
    await prisma.user.deleteMany();
    console.log('Cleared existing data');
  } catch (error) {
    console.log('Tables may not exist yet, continuing with seeding...');
  }

  // Create only the 4 report types from the actual pricing page
  console.log('📊 Creating report types from pricing page data...');

  const basicUS = await prisma.reportType.create({
    data: {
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
      isActive: true
    }
  });

  const premiumUS = await prisma.reportType.create({
    data: {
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
      isActive: true
    }
  });

  const basicCA = await prisma.reportType.create({
    data: {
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
      isActive: true
    }
  });

  const premiumCA = await prisma.reportType.create({
    data: {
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
      isActive: true
    }
  });

  // Create admin user with properly hashed password
  const adminPassword = 'D9&kLz@7!wXpQ4mR'; // Secure admin password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

  const adminUser = await prisma.user.upsert({
    where: { email: 'anassheikh52422@yahooo.com' },
    update: {
      password: hashedPassword,
      firstName: 'Anas',
      lastName: 'Sheikh',
      isAdmin: true
    },
    create: {
      email: 'anassheikh52422@yahooo.com',
      password: hashedPassword,
      firstName: 'Anas',
      lastName: 'Sheikh',
      isAdmin: true
    }
  });

  // Production seed - no sample transaction data
  console.log('🚗 Production database ready - no sample data created');

  console.log('✅ Production database seeded successfully!');
  console.log('📊 Created 4 report types from pricing page');
  console.log('👤 Created admin user');
  console.log('');
  console.log('🔑 Admin credentials:');
  console.log('Email: anassheikh52422@yahooo.com');
  console.log('Password: D9&kLz@7!wXpQ4mR');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
