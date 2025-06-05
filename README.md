# Vin Clearance - Vehicle History Report Platform

A comprehensive Next.js application for vehicle history reports with admin panel, payment processing, and database management.

## 🚀 Quick Start

### Automated Setup (Recommended)

**Windows:**
```bash
# Run as Administrator
setup.bat
```

**macOS/Linux:**
```bash
chmod +x setup.sh
./setup.sh
```

### Manual Setup

See [SETUP.md](SETUP.md) for detailed manual installation instructions.

## 📋 Features

### 🏠 Public Features
- **Vehicle History Reports**: Comprehensive VIN-based vehicle reports
- **Multiple Report Types**: Basic, Premium, and Professional packages
- **Secure Payment Processing**: Stripe integration with modern Elements
- **Responsive Design**: Mobile-friendly interface
- **Dark/Light Mode**: Theme switching capability

### 🔧 Admin Features
- **Admin Dashboard**: Comprehensive management interface
- **Report Management**: View, update, and manage vehicle reports
- **Transaction Management**: Monitor VIN transactions and payments
- **User Management**: Manage user accounts and permissions
- **Notifications System**: Real-time notifications and alerts
- **Analytics Dashboard**: Payment and usage analytics
- **Audit Logging**: Complete admin action tracking

### 🛠️ Technical Features
- **Performance Optimized**: Database connection pooling, query optimization
- **Security Enhanced**: Authentication, authorization, input validation
- **PWA Ready**: Progressive Web App capabilities
- **API First**: RESTful API endpoints
- **Database Agnostic**: Prisma ORM with MySQL support

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Next.js API Routes, Node.js
- **Database**: MySQL with Prisma ORM
- **Authentication**: Custom JWT-based auth
- **Payments**: Stripe with Elements
- **Styling**: Tailwind CSS
- **Icons**: React Icons

### Database Schema
- **users**: User accounts and authentication
- **vin_trx**: VIN transaction records
- **vehicle_reports**: Vehicle history reports
- **report_types**: Report package definitions
- **payments**: Payment transactions
- **notifications**: System notifications
- **admin_logs**: Admin action audit trail

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/vin_clearance_db"

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Admin Account
ADMIN_EMAIL="anassheikh52422@yahooo.com"
ADMIN_PASSWORD="D9&kLz@7!wXpQ4mR"

# Stripe Payment Processing
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your_publishable_key"
STRIPE_SECRET_KEY="sk_test_your_secret_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
STRIPE_ENVIRONMENT="test"
```

### Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed with sample data
npm run db:seed

# Open database browser
npx prisma studio
```

## 🚀 Development

### Start Development Server
```bash
npm run dev
```

### Available Scripts
```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run db:seed          # Seed database
npm run db:reset         # Reset and reseed database
npm run setup:verify     # Verify setup
npx prisma studio        # Database browser
```

### API Endpoints
- `GET /api/vin-trx` - VIN transactions with pagination
- `GET /api/admin/reports` - Admin reports management
- `GET /api/admin/notifications` - Notifications system
- `POST /api/stripe/create-payment-intent` - Create Stripe payment intent
- `POST /api/stripe/process` - Process Stripe payment
- `POST /api/stripe/webhook` - Handle Stripe webhooks
- `POST /api/payments/verify` - Verify payment status
- `GET /api/health` - Health check

## 🔒 Security

### Authentication
- JWT-based session management
- Bcrypt password hashing
- Rate limiting for login attempts
- CSRF protection

### Database Security
- Connection pooling with timeouts
- SQL injection prevention via Prisma
- Input validation and sanitization
- Dedicated database user with limited privileges

### API Security
- Request validation with Zod schemas
- Error handling and logging
- Timeout configurations
- Response compression

## 📊 Performance Optimizations

### Database Performance
- **Connection Pooling**: Optimized connection management
- **Query Optimization**: Efficient database queries
- **Indexing**: Performance indexes on frequently queried fields
- **Caching**: API response caching with stale-while-revalidate

### Frontend Performance
- **Code Splitting**: Optimized bundle splitting
- **Lazy Loading**: Component lazy loading
- **Debounced Search**: Optimized search functionality
- **Skeleton Loading**: Better perceived performance

### Build Performance
- **Webpack Optimization**: Bundle size optimization
- **Tree Shaking**: Unused code elimination
- **Compression**: Gzip compression for assets
- **Caching**: Optimized caching strategies

## 🔍 Verification

### Setup Verification
```bash
npm run setup:verify  # Verify complete setup
```

## 📱 PWA Features

- Offline capability
- App-like experience
- Push notifications (configurable)
- Install prompts
- Service worker caching

## 🔄 Deployment

### Standalone Deployment (Recommended)
```bash
# Initial system setup (run as root)
sudo ./setup-standalone.sh

# Deploy application
./deploy.sh

# Start services
pm2 start ecosystem.config.js
pm2 save
pm2 startup
sudo systemctl start nginx
sudo systemctl enable nginx
```

For detailed standalone deployment instructions, see [STANDALONE_DEPLOYMENT.md](STANDALONE_DEPLOYMENT.md).

### Manual Production Build
```bash
npm run build
npm start
```

### Environment Setup
1. Set `NODE_ENV=production`
2. Update `NEXTAUTH_URL` to production domain
3. Configure production database
4. Set up Stripe production credentials
5. ✅ SSL/TLS certificates installed and auto-renewing

### SSL Certificate Status
- **HTTPS**: ✅ Active on https://vinclearance.com
- **Security**: A+ grade with HTTP/2 and HSTS
- **Auto-Renewal**: ✅ Configured via Let's Encrypt
- **Expiry**: August 26, 2025 (auto-renews)

### Security Checklist
- [ ] Change default admin password
- [ ] Update Stripe to production mode
- [ ] Configure SMTP for emails
- [ ] Set `NODE_TLS_REJECT_UNAUTHORIZED=1`
- [ ] Enable security headers
- [ ] Set up database backups

## 📞 Support

### Troubleshooting
1. **Database Connection Issues**: Ensure MySQL is running
2. **Build Errors**: Clear `.next` directory and rebuild
3. **Port Conflicts**: Change port in package.json
4. **Permission Errors**: Check file permissions

### Common Commands
```bash
# Reset everything
npm run db:reset

# Clear build cache
rm -rf .next && npm run build

# Check database connection
npx prisma db pull

# View logs
npm run dev (check terminal output)
```

---

## 💳 Stripe Payment Integration

This application includes a comprehensive Stripe payment integration with modern features:

### Features
- **Stripe Hosted Checkout**: Secure, PCI-compliant checkout pages
- **Checkout Sessions**: Modern payment processing with 3D Secure support
- **Webhook Handling**: Real-time payment status updates
- **Multiple Payment Methods**: Credit cards, digital wallets, and more
- **Test & Live Modes**: Easy switching between development and production
- **Error Handling**: User-friendly error messages and retry logic
- **Payment Analytics**: Comprehensive payment tracking and reporting

### Setup
1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Stripe Dashboard
3. Configure webhook endpoints for real-time updates
4. Set environment variables (see [STRIPE_SETUP.md](STRIPE_SETUP.md))

### Components
- Checkout page at `/checkout`: Collects customer info and redirects to Stripe
- Success page at `/payment/success`: Handles successful payments
- Cancelled page at `/payment/cancelled`: Handles cancelled payments

### API Endpoints
- `POST /api/stripe/create-checkout-session`: Create Stripe Checkout Session
- `POST /api/stripe/webhook`: Handle Stripe webhooks
- `POST /api/payments/verify`: Verify payment status
- `GET /api/reports/[id]/status`: Check report status
- `GET /api/reports/[id]/download`: Download completed report

For detailed setup instructions, see [STRIPE_SETUP.md](STRIPE_SETUP.md).

---

**Quick Links:**
- [Detailed Setup Guide](SETUP.md)
- [Standalone Deployment Guide](STANDALONE_DEPLOYMENT.md)
- [SSL Certificate Setup](SSL_SETUP_SUMMARY.md)
- [Stripe Setup Guide](STRIPE_SETUP.md)
- [Admin Panel](https://vinclearance.com/admin/login)
- [API Documentation](https://vinclearance.com/api)
- [Database Browser](http://localhost:5555) (when running Prisma Studio)
