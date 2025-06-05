/**
 * Stripe Client Configuration
 *
 * This file handles Stripe client initialization for both server-side and client-side usage.
 */

// Note: Client-side Stripe.js not needed for hosted checkout
// import { loadStripe, Stripe } from '@stripe/stripe-js';

// Server-side Stripe instance
let stripeServerInstance: any = null;

/**
 * Get server-side Stripe instance
 */
export function getStripeServer() {
  if (!stripeServerInstance) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const StripeServer = require('stripe');
    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }

    stripeServerInstance = new StripeServer(secretKey, {
      apiVersion: '2024-06-20', // Updated to latest API version
      typescript: true,
    });
  }

  return stripeServerInstance;
}

/**
 * Get Stripe publishable key for hosted checkout
 * Note: Client-side Stripe.js not needed for hosted checkout,
 * but publishable key may be needed for some integrations
 */
export function getStripePublishableKey(): string | null {
  return process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || null;
}

/**
 * Stripe configuration constants for hosted checkout
 */
export const STRIPE_CONFIG = {
  currency: 'usd',
  country: 'US',
  // Hosted checkout configuration
  checkout: {
    allowedCountries: ['US', 'CA'], // Adjust based on your service areas
    billingAddressCollection: 'required',
    phoneNumberCollection: true,
    shippingAddressCollection: false, // Set to true if you need shipping
    sessionExpiry: 30 * 60, // 30 minutes in seconds
  },
} as const;

/**
 * Stripe webhook configuration
 */
export const STRIPE_WEBHOOK_CONFIG = {
  secret: process.env.STRIPE_WEBHOOK_SECRET,
  tolerance: 300, // 5 minutes
} as const;

/**
 * Validate Stripe configuration
 */
export function validateStripeConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Server-side validation
  if (typeof window === 'undefined') {
    if (!process.env.STRIPE_SECRET_KEY) {
      errors.push('STRIPE_SECRET_KEY is not configured');
    }
    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      errors.push('STRIPE_WEBHOOK_SECRET is not configured');
    }
  }

  // Client-side validation
  if (typeof window !== 'undefined') {
    if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      errors.push('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format amount for Stripe (convert to cents)
 */
export function formatAmountForStripe(amount: number, currency: string = 'usd'): number {
  // Stripe expects amounts in the smallest currency unit (cents for USD)
  return Math.round(amount * 100);
}

/**
 * Format amount from Stripe (convert from cents)
 */
export function formatAmountFromStripe(amount: number, currency: string = 'usd'): number {
  return amount / 100;
}

/**
 * Get Stripe environment info
 */
export function getStripeEnvironment() {
  const isProduction = process.env.STRIPE_ENVIRONMENT === 'live';
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  return {
    isProduction,
    isTest: !isProduction,
    hasValidSecretKey: secretKey?.startsWith(isProduction ? 'sk_live_' : 'sk_test_'),
    hasValidPublishableKey: publishableKey?.startsWith(isProduction ? 'pk_live_' : 'pk_test_'),
  };
}
