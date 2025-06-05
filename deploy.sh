#!/bin/bash

# VIN Clearance Application - Hostinger VPS Deployment Script
# This script automates the deployment process for production

set -e  # Exit on any error

echo "🚀 Starting VIN Clearance Application Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

print_status "Node.js version: $(node -v) ✓"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed."
    exit 1
fi

print_status "npm version: $(npm -v) ✓"

# Set production environment
export NODE_ENV=production

# Copy production environment file
if [ -f ".env.production" ]; then
    print_status "Using production environment configuration..."
    cp .env.production .env.local
else
    print_warning "No .env.production file found. Using existing .env file."
fi

# Install dependencies
print_status "Installing production dependencies..."
npm ci --only=production

# Generate Prisma client
print_status "Generating Prisma client..."
npx prisma generate

# Run database migrations (if needed)
print_status "Running database migrations..."
npx prisma db push

# Build the application
print_status "Building Next.js application..."
npm run build

# Check if build was successful
if [ ! -d ".next" ]; then
    print_error "Build failed! .next directory not found."
    exit 1
fi

print_status "Build completed successfully! ✓"

# Create PM2 ecosystem file
print_status "Creating PM2 configuration..."
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'vin-clearance',
    script: 'npm',
    args: 'start',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF

# Create logs directory
mkdir -p logs

print_status "Deployment completed successfully! 🎉"
print_status ""
print_status "Verifying critical routes..."

# Verify that critical pages exist in the build
CRITICAL_ROUTES=(
    ".next/server/app/payment/cancelled/page.js"
    ".next/server/app/payment/success/page.js"
    ".next/server/app/payment/failed/page.js"
)

for route in "${CRITICAL_ROUTES[@]}"; do
    if [ -f "$route" ]; then
        print_status "✓ $route exists"
    else
        print_warning "⚠ $route missing"
    fi
done

print_status ""
print_status "Next steps:"
print_status "1. Install PM2 globally: npm install -g pm2"
print_status "2. Start the application: pm2 start ecosystem.config.js"
print_status "3. Save PM2 configuration: pm2 save"
print_status "4. Setup PM2 startup: pm2 startup"
print_status ""
print_status "Your application will be available at: http://localhost:3000"
print_status "Configure your reverse proxy (Nginx) to point to this port."
print_status ""
print_status "Test critical routes after deployment:"
print_status "- http://localhost:3000/payment/cancelled?reportId=11"
print_status "- http://localhost:3000/payment/success"
print_status "- http://localhost:3000/payment/failed"
