/**
 * Enhanced TypeScript types for Stripe integration
 * Supports both hosted checkout and custom Stripe Elements
 */

import type { PaymentIntent, StripeError as StripeJSError, PaymentMethod } from '@stripe/stripe-js';

/**
 * Enhanced Stripe Payment Intent types
 */
export interface StripePaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'requires_capture' | 'canceled' | 'succeeded';
  client_secret: string;
  metadata: Record<string, string>;
  description?: string;
  receipt_email?: string;
  created: number;
  next_action?: {
    type: string;
    [key: string]: any;
  };
}

/**
 * Enhanced Payment Form Types for Stripe Elements
 */
export interface PaymentFormProps {
  clientSecret: string;
  amount: number;
  currency: string;
  onSuccess: (paymentIntent: PaymentIntent) => void;
  onError: (error: string) => void;
  customerInfo: CustomerInfo;
  locale?: string;
  enableBillingAddress?: boolean;
  enableSavePaymentMethod?: boolean;
}

export interface CustomerInfo {
  email: string;
  name: string;
  phone?: string;
  address?: CustomerAddress;
}

export interface CustomerAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

/**
 * Payment State Management
 */
export interface PaymentState {
  isLoading: boolean;
  isComplete: boolean;
  isProcessing: boolean;
  error: string;
  paymentElementReady: boolean;
  addressElementReady: boolean;
  cardBrand: string | null;
  last4: string | null;
}

/**
 * Security Features
 */
export interface SecurityFeatures {
  sslEnabled: boolean;
  pciCompliant: boolean;
  fraudProtection: boolean;
  dataEncryption: boolean;
}

/**
 * Payment form data types (legacy)
 */
export interface PaymentFormData {
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  billingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

/**
 * Checkout session creation request
 */
export interface CreateCheckoutSessionRequest {
  reportId: number;
  amount: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  metadata?: Record<string, string>;
}

/**
 * Checkout session creation response
 */
export interface CreateCheckoutSessionResponse {
  success: boolean;
  data?: {
    sessionId: string;
    url: string;
    amount: number;
    currency: string;
  };
  error?: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Payment intent creation request (for backward compatibility)
 */
export interface CreatePaymentIntentRequest {
  reportId: number;
  amount: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  metadata?: Record<string, string>;
}

/**
 * Payment intent creation response (for backward compatibility)
 */
export interface CreatePaymentIntentResponse {
  success: boolean;
  data?: {
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
  };
  error?: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Stripe Checkout Session types
 */
export interface StripeCheckoutSession {
  id: string;
  payment_status: 'paid' | 'unpaid' | 'no_payment_required';
  status: 'open' | 'complete' | 'expired';
  amount_total: number;
  currency: string;
  customer_details?: {
    email?: string;
    name?: string;
    phone?: string;
    address?: {
      city?: string;
      country?: string;
      line1?: string;
      line2?: string;
      postal_code?: string;
      state?: string;
    };
  };
  metadata: Record<string, string>;
  payment_intent: string;
  url?: string;
  expires_at: number;
  created: number;
}

/**
 * Payment verification request
 */
export interface PaymentVerificationRequest {
  sessionId?: string;
  paymentIntentId?: string;
  paymentIntentClientSecret?: string;
}

/**
 * Payment verification response
 */
export interface PaymentVerificationResponse {
  success: boolean;
  data?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    reportId: number;
    customerEmail: string;
    vin: string;
    reportType: string;
    createdAt: string;
  };
  error?: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Report status response
 */
export interface ReportStatusResponse {
  success: boolean;
  data?: {
    id: number;
    vin: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    reportType: {
      id: number;
      name: string;
      code: string;
    } | null;
    hasReportData: boolean;
    isComplete: boolean;
  };
  error?: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Stripe webhook event types
 */
export interface StripeWebhookEvent {
  id: string;
  type: string;
  created: number;
  data: {
    object: any;
  };
  api_version: string;
  pending_webhooks: number;
  request: {
    id: string;
    idempotency_key?: string;
  };
}

/**
 * Stripe error types
 */
export interface StripeError {
  type: 'card_error' | 'validation_error' | 'api_error' | 'authentication_error' | 'rate_limit_error' | 'idempotency_error' | 'invalid_request_error';
  code?: string;
  message: string;
  param?: string;
  decline_code?: string;
  charge?: string;
  payment_intent?: {
    id: string;
    status: string;
  };
}

/**
 * Payment method types
 */
export interface StripePaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'ideal' | 'sepa_debit' | 'sofort' | 'p24' | 'bancontact' | 'giropay' | 'eps' | 'afterpay_clearpay' | 'klarna' | 'affirm';
  card?: {
    brand: string;
    country: string;
    exp_month: number;
    exp_year: number;
    fingerprint: string;
    funding: string;
    last4: string;
    three_d_secure_usage?: {
      supported: boolean;
    };
  };
  billing_details: {
    address?: {
      city?: string;
      country?: string;
      line1?: string;
      line2?: string;
      postal_code?: string;
      state?: string;
    };
    email?: string;
    name?: string;
    phone?: string;
  };
  created: number;
  customer?: string;
  metadata: Record<string, string>;
}

/**
 * Stripe customer types
 */
export interface StripeCustomer {
  id: string;
  email?: string;
  name?: string;
  phone?: string;
  address?: {
    city?: string;
    country?: string;
    line1?: string;
    line2?: string;
    postal_code?: string;
    state?: string;
  };
  created: number;
  default_source?: string;
  metadata: Record<string, string>;
}

/**
 * Payment analytics types
 */
export interface PaymentAnalytics {
  totalRevenue: number;
  transactionCount: number;
  averageTransaction: number;
  successRate: number;
  refundRate: number;
  chargebackRate: number;
  trends: Array<{
    date: string;
    revenue: number;
    transactions: number;
    successRate: number;
  }>;
  paymentMethods: Array<{
    method: string;
    revenue: number;
    transactions: number;
    successRate: number;
  }>;
}

/**
 * Stripe configuration types for hosted checkout
 */
export interface StripeConfig {
  publishableKey: string;
  secretKey: string;
  webhookSecret: string;
  environment: 'test' | 'live';
  currency: string;
  country: string;
  checkout: {
    allowedCountries: string[];
    billingAddressCollection: 'auto' | 'required';
    phoneNumberCollection: boolean;
    shippingAddressCollection: boolean;
    sessionExpiry: number;
  };
}

/**
 * Enhanced Stripe Elements Configuration Types
 */
export interface StripeProviderProps {
  children: React.ReactNode;
  clientSecret?: string;
  locale?: Locale;
}

export interface StripeAppearanceConfig {
  theme?: 'stripe' | 'night' | 'flat';
  variables?: {
    colorPrimary?: string;
    colorBackground?: string;
    colorText?: string;
    colorDanger?: string;
    colorSuccess?: string;
    colorWarning?: string;
    fontFamily?: string;
    fontSizeBase?: string;
    spacingUnit?: string;
    borderRadius?: string;
    focusBoxShadow?: string;
    [key: string]: string | undefined;
  };
  rules?: {
    [selector: string]: {
      [property: string]: string;
    };
  };
}

export interface PaymentElementConfig {
  layout?: 'tabs' | 'accordion' | 'auto';
  paymentMethodOrder?: PaymentMethodType[];
  fields?: {
    billingDetails?: 'auto' | 'never' | BillingDetailsFields;
  };
  terms?: {
    card?: 'auto' | 'always' | 'never';
    applePay?: 'auto' | 'always' | 'never';
    googlePay?: 'auto' | 'always' | 'never';
  };
  wallets?: {
    applePay?: 'auto' | 'always' | 'never';
    googlePay?: 'auto' | 'always' | 'never';
  };
  defaultValues?: {
    billingDetails?: Partial<CustomerInfo>;
  };
}

export interface BillingDetailsFields {
  name?: 'auto' | 'never';
  email?: 'auto' | 'never';
  phone?: 'auto' | 'never';
  address?: 'auto' | 'never' | AddressFields;
}

export interface AddressFields {
  country?: 'auto' | 'never';
  line1?: 'auto' | 'never';
  line2?: 'auto' | 'never';
  city?: 'auto' | 'never';
  state?: 'auto' | 'never';
  postalCode?: 'auto' | 'never';
}

/**
 * Enhanced Payment Method Types
 */
export type PaymentMethodType = 'card' | 'apple_pay' | 'google_pay' | 'link' | 'klarna' | 'afterpay_clearpay';

export interface PaymentMethodDetails {
  type: PaymentMethodType;
  brand?: string;
  last4?: string;
  exp_month?: number;
  exp_year?: number;
  country?: string;
}

/**
 * Enhanced Utility Types
 */
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
export type ReportStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type Currency = 'usd' | 'eur' | 'gbp' | 'cad' | 'aud' | 'jpy' | 'chf' | 'sek' | 'nok' | 'dkk';
export type Locale = 'auto' | 'en' | 'es' | 'fr' | 'de' | 'it' | 'ja' | 'zh' | 'pt' | 'ru';

/**
 * Event Handler Types
 */
export type PaymentSuccessHandler = (paymentIntent: PaymentIntent) => void;
export type PaymentErrorHandler = (error: string) => void;
export type PaymentElementChangeHandler = (event: any) => void;

/**
 * Enhanced Error Types
 */
export interface ValidationError {
  field: string;
  message: string;
}

export interface EnhancedStripeError extends StripeJSError {
  type: 'card_error' | 'validation_error' | 'api_error' | 'authentication_error' | 'rate_limit_error' | 'api_connection_error';
  code?: string;
  message: string;
  param?: string;
  decline_code?: string;
}

/**
 * Constants
 */
export const SUPPORTED_CURRENCIES: Currency[] = [
  'usd', 'eur', 'gbp', 'cad', 'aud', 'jpy', 'chf', 'sek', 'nok', 'dkk'
];

export const SUPPORTED_LOCALES: Locale[] = [
  'auto', 'en', 'es', 'fr', 'de', 'it', 'ja', 'zh', 'pt', 'ru'
];

export const PAYMENT_METHOD_TYPES: PaymentMethodType[] = [
  'card', 'apple_pay', 'google_pay', 'link', 'klarna', 'afterpay_clearpay'
];

/**
 * API response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}
