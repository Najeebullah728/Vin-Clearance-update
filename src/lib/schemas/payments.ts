import { z } from 'zod';
import {
  emailSchema,
  nameSchema,
  addressSchema,
  citySchema,
  stateSchema,
  zipCodeSchema,
  countrySchema,
  currencySchema,
  amountSchema,
  idSchema,
  stringIdSchema,
  paginationSchema,
  sanitizeInput
} from './common';

// Credit card validation schema
export const creditCardSchema = z.object({
  cardNumber: z.string()
    .min(13, 'Card number must be at least 13 digits')
    .max(19, 'Card number must be at most 19 digits')
    .regex(/^[0-9\s-]+$/, 'Card number contains invalid characters')
    .transform((cardNumber) => cardNumber.replace(/[\s-]/g, '')), // Remove spaces and dashes
  expirationDate: z.string()
    .regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Expiration date must be in MM/YY format')
    .refine((date) => {
      const [month, year] = date.split('/');
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100; // Get last 2 digits of current year
      const currentMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11

      const cardYear = parseInt(year);
      const cardMonth = parseInt(month);

      // Card is valid if it's in the future or current month/year
      if (cardYear > currentYear) {
        return true;
      } else if (cardYear === currentYear) {
        return cardMonth >= currentMonth;
      }
      return false;
    }, 'Card has expired'),
  cardCode: z.string()
    .min(3, 'CVV must be at least 3 digits')
    .max(4, 'CVV must be at most 4 digits')
    .regex(/^[0-9]+$/, 'CVV must contain only numbers'),
  cardholderName: z.string()
    .min(1, 'Cardholder name is required')
    .max(100, 'Cardholder name must be less than 100 characters')
    .regex(/^[a-zA-Z\s\-'\.]+$/, 'Cardholder name contains invalid characters')
    .transform((name) => sanitizeInput(name.trim())),
});

// Billing address schema
export const billingAddressSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  phone: z.string()
    .regex(/^[\+]?[0-9][\d\s\-\(\)\.]{0,20}$/, 'Please enter a valid phone number')
    .optional()
    .or(z.literal('')),
  address: addressSchema,
  city: citySchema,
  state: stateSchema,
  zip: zipCodeSchema,
  country: countrySchema,
});

// Payment processing schema
export const paymentProcessingSchema = z.object({
  amount: amountSchema,
  currency: currencySchema,
  reportId: z.union([idSchema, z.string().transform((val) => parseInt(val, 10))]),
  userId: idSchema.optional(),
  description: z.string()
    .max(255, 'Description must be less than 255 characters')
    .optional()
    .transform((desc) => desc ? sanitizeInput(desc.trim()) : undefined),
  invoiceNumber: z.string()
    .max(50, 'Invoice number must be less than 50 characters')
    .optional(),
  metadata: z.record(z.string()).optional(),
}).merge(creditCardSchema).merge(billingAddressSchema);

// Stripe specific credit card schema (expects MM/YY format)
export const stripeCreditCardSchema = z.object({
  cardNumber: z.string()
    .min(13, 'Card number must be at least 13 digits')
    .max(19, 'Card number must be at most 19 digits')
    .regex(/^[0-9\s-]+$/, 'Card number contains invalid characters')
    .transform((cardNumber) => cardNumber.replace(/[\s-]/g, '')), // Remove spaces and dashes
  expirationDate: z.string()
    .regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Expiration date must be in MM/YY format')
    .refine((date) => {
      const [month, year] = date.split('/');
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100; // Get last 2 digits of current year
      const currentMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11

      const cardYear = parseInt(year);
      const cardMonth = parseInt(month);

      // Card is valid if it's in the future or current month/year
      if (cardYear > currentYear) {
        return true;
      } else if (cardYear === currentYear) {
        return cardMonth >= currentMonth;
      }
      return false;
    }, 'Card has expired'),
  cardCode: z.string()
    .min(3, 'CVV must be at least 3 digits')
    .max(4, 'CVV must be at most 4 digits')
    .regex(/^[0-9]+$/, 'CVV must contain only numbers'),
  cardholderName: z.string()
    .min(1, 'Cardholder name is required')
    .max(100, 'Cardholder name must be less than 100 characters')
    .regex(/^[a-zA-Z\s\-'\.]+$/, 'Cardholder name contains invalid characters')
    .transform((name) => sanitizeInput(name.trim())),
});

// Simplified billing address schema for Stripe (optional fields)
export const stripeBillingAddressSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  phone: z.string()
    .optional()
    .or(z.literal('')),
  address: addressSchema.optional().or(z.literal('')),
  city: citySchema.optional().or(z.literal('')),
  state: stateSchema.optional().or(z.literal('')),
  zip: zipCodeSchema.optional().or(z.literal('')),
  country: countrySchema.optional().or(z.literal('')),
});

// Stripe Checkout Session schema (for hosted checkout)
export const stripeCheckoutSessionSchema = z.object({
  reportId: z.union([idSchema, z.string().transform((val) => parseInt(val, 10))]),
  amount: amountSchema,
  currency: currencySchema,
  customerEmail: z.string().email(),
  customerName: z.string().min(1, 'Customer name is required'),
  metadata: z.record(z.string()).optional(),
});

// Payment query schema
export const paymentQuerySchema = z.object({
  userId: stringIdSchema.optional(),
  reportId: stringIdSchema.optional(),
  status: z.enum(['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded']).optional(),
  paymentMethod: z.enum(['stripe', 'paypal', 'authorize_net']).optional(),
  amountMin: z.string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Invalid amount format')
    .transform((val) => parseFloat(val))
    .optional(),
  amountMax: z.string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Invalid amount format')
    .transform((val) => parseFloat(val))
    .optional(),
  dateFrom: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  transactionId: z.string()
    .max(50, 'Transaction ID too long')
    .optional(),
  search: z.string()
    .max(100, 'Search term too long')
    .optional()
    .transform((search) => search ? sanitizeInput(search.trim()) : undefined),
}).merge(paginationSchema);

// Refund schema
export const refundSchema = z.object({
  paymentId: idSchema,
  amount: amountSchema.optional(), // If not provided, full refund
  reason: z.string()
    .min(1, 'Refund reason is required')
    .max(500, 'Reason must be less than 500 characters')
    .transform((reason) => sanitizeInput(reason.trim())),
  adminNotes: z.string()
    .max(1000, 'Admin notes must be less than 1000 characters')
    .optional()
    .transform((notes) => notes ? sanitizeInput(notes.trim()) : undefined),
});

// Payment method schema
export const paymentMethodSchema = z.object({
  type: z.enum(['credit_card', 'debit_card', 'bank_transfer', 'digital_wallet']),
  provider: z.enum(['stripe', 'paypal', 'apple_pay', 'google_pay', 'authorize_net']),
  isDefault: z.boolean().default(false),
  metadata: z.record(z.string()).optional(),
}).merge(creditCardSchema.partial());

// Subscription payment schema
export const subscriptionPaymentSchema = z.object({
  planId: idSchema,
  userId: idSchema,
  billingCycle: z.enum(['monthly', 'quarterly', 'yearly']),
  startDate: z.date().optional(),
  trialDays: z.number().int().min(0).max(365).optional(),
  couponCode: z.string()
    .max(50, 'Coupon code too long')
    .optional()
    .transform((code) => code ? code.toUpperCase().trim() : undefined),
}).merge(billingAddressSchema).merge(creditCardSchema);

// Payment webhook schema
export const paymentWebhookSchema = z.object({
  eventType: z.enum([
    'payment.completed',
    'payment.failed',
    'payment.cancelled',
    'payment.refunded',
    'subscription.created',
    'subscription.cancelled',
    'subscription.renewed'
  ]),
  paymentId: z.string(),
  transactionId: z.string().optional(),
  amount: amountSchema,
  currency: currencySchema,
  status: z.enum(['completed', 'failed', 'cancelled', 'refunded']),
  timestamp: z.string().datetime(),
  signature: z.string(),
  rawData: z.any(),
});

// Payment analytics schema
export const paymentAnalyticsSchema = z.object({
  dateFrom: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  dateTo: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  groupBy: z.enum(['day', 'week', 'month', 'year']).default('day'),
  metrics: z.array(z.enum([
    'total_revenue',
    'transaction_count',
    'average_transaction',
    'success_rate',
    'refund_rate',
    'chargeback_rate'
  ])).min(1, 'At least one metric is required').optional(),
  filters: z.object({
    paymentMethod: z.enum(['stripe', 'paypal', 'authorize_net']).optional(),
    status: z.enum(['completed', 'failed', 'cancelled', 'refunded']).optional(),
    reportType: z.string().optional(),
  }).optional(),
});

export type CreditCardInput = z.infer<typeof creditCardSchema>;
export type StripeCreditCardInput = z.infer<typeof stripeCreditCardSchema>;
export type BillingAddressInput = z.infer<typeof billingAddressSchema>;
export type PaymentProcessingInput = z.infer<typeof paymentProcessingSchema>;
export type StripeCheckoutSessionInput = z.infer<typeof stripeCheckoutSessionSchema>;
export type PaymentQueryInput = z.infer<typeof paymentQuerySchema>;
export type RefundInput = z.infer<typeof refundSchema>;
export type PaymentMethodInput = z.infer<typeof paymentMethodSchema>;
export type SubscriptionPaymentInput = z.infer<typeof subscriptionPaymentSchema>;
export type PaymentWebhookInput = z.infer<typeof paymentWebhookSchema>;
export type PaymentAnalyticsInput = z.infer<typeof paymentAnalyticsSchema>;
