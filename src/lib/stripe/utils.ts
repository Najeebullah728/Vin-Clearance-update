import type { StripeError, Currency, PaymentStatus } from '@/types/stripe';

/**
 * Format amount for Stripe (convert to cents)
 */
export function formatAmountForStripe(amount: number, currency: Currency = 'usd'): number {
  // Zero-decimal currencies (e.g., JPY) don't need to be multiplied by 100
  const zeroDecimalCurrencies = ['jpy', 'krw', 'vnd', 'clp', 'pyg', 'rwf', 'ugx', 'xaf', 'xof'];
  
  if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    return Math.round(amount);
  }
  
  return Math.round(amount * 100);
}

/**
 * Format amount from Stripe (convert from cents)
 */
export function formatAmountFromStripe(amount: number, currency: Currency = 'usd'): number {
  // Zero-decimal currencies (e.g., JPY) don't need to be divided by 100
  const zeroDecimalCurrencies = ['jpy', 'krw', 'vnd', 'clp', 'pyg', 'rwf', 'ugx', 'xaf', 'xof'];
  
  if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    return amount;
  }
  
  return amount / 100;
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: Currency = 'usd'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: Currency = 'usd'): string {
  const symbols: Record<Currency, string> = {
    usd: '$',
    eur: '€',
    gbp: '£',
    cad: 'C$',
    aud: 'A$',
    jpy: '¥',
  };
  
  return symbols[currency] || currency.toUpperCase();
}

/**
 * Validate card number using Luhn algorithm
 */
export function validateCardNumber(cardNumber: string): boolean {
  // Remove spaces and non-digits
  const cleanNumber = cardNumber.replace(/\D/g, '');
  
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return false;
  }
  
  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i), 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

/**
 * Get card type from card number
 */
export function getCardType(cardNumber: string): string {
  const cleanNumber = cardNumber.replace(/\D/g, '');
  
  // Visa
  if (/^4/.test(cleanNumber)) {
    return 'visa';
  }
  
  // Mastercard
  if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) {
    return 'mastercard';
  }
  
  // American Express
  if (/^3[47]/.test(cleanNumber)) {
    return 'amex';
  }
  
  // Discover
  if (/^6(?:011|5)/.test(cleanNumber)) {
    return 'discover';
  }
  
  // Diners Club
  if (/^3[0689]/.test(cleanNumber)) {
    return 'diners';
  }
  
  // JCB
  if (/^35/.test(cleanNumber)) {
    return 'jcb';
  }
  
  return 'unknown';
}

/**
 * Format card number with spaces
 */
export function formatCardNumber(cardNumber: string): string {
  const cleanNumber = cardNumber.replace(/\D/g, '');
  const cardType = getCardType(cleanNumber);
  
  // American Express: 4-6-5 format
  if (cardType === 'amex') {
    return cleanNumber.replace(/(\d{4})(\d{6})(\d{5})/, '$1 $2 $3');
  }
  
  // Default: 4-4-4-4 format
  return cleanNumber.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * Validate expiry date
 */
export function validateExpiryDate(expiryDate: string): boolean {
  const match = expiryDate.match(/^(\d{2})\/(\d{2})$/);
  
  if (!match) {
    return false;
  }
  
  const month = parseInt(match[1], 10);
  const year = parseInt(match[2], 10) + 2000; // Convert YY to YYYY
  
  if (month < 1 || month > 12) {
    return false;
  }
  
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return false;
  }
  
  return true;
}

/**
 * Validate CVV
 */
export function validateCVV(cvv: string, cardType: string = 'unknown'): boolean {
  const cleanCVV = cvv.replace(/\D/g, '');
  
  // American Express uses 4-digit CVV
  if (cardType === 'amex') {
    return cleanCVV.length === 4;
  }
  
  // Most other cards use 3-digit CVV
  return cleanCVV.length === 3;
}

/**
 * Parse Stripe error message
 */
export function parseStripeError(error: StripeError): string {
  switch (error.type) {
    case 'card_error':
      switch (error.code) {
        case 'card_declined':
          return 'Your card was declined. Please try a different payment method.';
        case 'expired_card':
          return 'Your card has expired. Please use a different card.';
        case 'incorrect_cvc':
          return 'Your card\'s security code is incorrect.';
        case 'insufficient_funds':
          return 'Your card has insufficient funds.';
        case 'processing_error':
          return 'An error occurred while processing your card. Please try again.';
        default:
          return error.message || 'Your card was declined.';
      }
    
    case 'validation_error':
      return error.message || 'Please check your payment information.';
    
    case 'authentication_error':
      return 'Authentication failed. Please check your API keys.';
    
    case 'rate_limit_error':
      return 'Too many requests. Please try again later.';
    
    case 'api_error':
      return 'A server error occurred. Please try again.';
    
    default:
      return error.message || 'An unexpected error occurred.';
  }
}

/**
 * Get payment status color for UI
 */
export function getPaymentStatusColor(status: PaymentStatus): string {
  switch (status) {
    case 'completed':
      return 'green';
    case 'processing':
      return 'blue';
    case 'pending':
      return 'yellow';
    case 'failed':
    case 'cancelled':
      return 'red';
    case 'refunded':
      return 'gray';
    default:
      return 'gray';
  }
}

/**
 * Get payment status display text
 */
export function getPaymentStatusText(status: PaymentStatus): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'processing':
      return 'Processing';
    case 'completed':
      return 'Completed';
    case 'failed':
      return 'Failed';
    case 'cancelled':
      return 'Cancelled';
    case 'refunded':
      return 'Refunded';
    default:
      return 'Unknown';
  }
}

/**
 * Generate payment reference number
 */
export function generatePaymentReference(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `PAY-${timestamp}-${random}`.toUpperCase();
}

/**
 * Check if environment is production
 */
export function isProduction(): boolean {
  return process.env.STRIPE_ENVIRONMENT === 'live' || process.env.NODE_ENV === 'production';
}

/**
 * Get Stripe environment info
 */
export function getStripeEnvironment() {
  const isLive = process.env.STRIPE_ENVIRONMENT === 'live';
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  return {
    isProduction: isLive,
    isTest: !isLive,
    hasValidSecretKey: secretKey?.startsWith(isLive ? 'sk_live_' : 'sk_test_'),
    hasValidPublishableKey: publishableKey?.startsWith(isLive ? 'pk_live_' : 'pk_test_'),
    environment: isLive ? 'live' : 'test',
  };
}

/**
 * Mask sensitive data for logging
 */
export function maskSensitiveData(data: any): any {
  if (typeof data !== 'object' || data === null) {
    return data;
  }

  const masked = { ...data };
  const sensitiveFields = ['cardNumber', 'cvv', 'ssn', 'password', 'secret', 'key'];

  for (const field of sensitiveFields) {
    if (masked[field]) {
      if (field === 'cardNumber') {
        // Show only last 4 digits
        masked[field] = `****-****-****-${masked[field].slice(-4)}`;
      } else {
        masked[field] = '***';
      }
    }
  }

  return masked;
}
