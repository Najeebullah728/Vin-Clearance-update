/**
 * Test Card Detection Utility
 * 
 * This utility provides functions to detect and block test credit card numbers
 * in production environments to prevent fraudulent or test transactions.
 */

/**
 * Known test card numbers that should be blocked in production
 * Includes test cards from major payment processors
 */
export const TEST_CARD_NUMBERS = new Set([
  // Authorize.Net Test Cards
  '4111111111111111', // Visa
  '4012888888881881', // Visa
  '4222222222222', // Visa (13 digits)
  '5555555555554444', // Mastercard
  '5105105105105100', // Mastercard
  '378282246310005', // American Express
  '371449635398431', // American Express
  '6011111111111117', // Discover
  '6011000990139424', // Discover
  '3530111333300000', // JCB
  '3566002020360505', // JCB
  '30569309025904', // Diners Club (14 digits)
  '38520000023237', // Diners Club
  
  // Stripe Test Cards
  '4242424242424242', // Visa
  '4000056655665556', // Visa (debit)
  '2223003122003222', // Mastercard (2-series)
  '5200828282828210', // Mastercard (debit)
  '5105105105105100', // Mastercard (prepaid)
  '4000000000000002', // Generic decline
  '4000000000009995', // Insufficient funds
  '4000000000009987', // Lost card
  '4000000000009979', // Stolen card
  '4000000000000341', // Charge declined
  '4000000000000010', // Invalid card
  '4000000000000069', // Expired card
  '4000000000000127', // Incorrect CVC
  '4000000000000119', // Processing error
  '4242424242424241', // Invalid Luhn
  
  // PayPal Test Cards
  '4032035728153361', // Visa
  '4111111111111111', // Visa (duplicate but commonly used)
  '5555555555554444', // Mastercard (duplicate but commonly used)
  
  // Square Test Cards
  '4532015112830366', // Visa
  '5555555555554444', // Mastercard (duplicate)
  
  // Additional common test patterns
  '4000000000000101', // Visa test
  '4000000000000259', // Visa test
  '4000000000000267', // Visa test
  '4000000000000275', // Visa test
  '4000000000000283', // Visa test
  '4000000000000291', // Visa test
  '4000000000000309', // Visa test
  '4000000000000317', // Visa test
  '4000000000000325', // Visa test
  '4000000000000333', // Visa test
]);

/**
 * Test card patterns that should be blocked
 * These are regex patterns for common test card formats
 */
export const TEST_CARD_PATTERNS = [
  /^4111111111111111$/, // Common Visa test
  /^4242424242424242$/, // Common Stripe test
  /^5555555555554444$/, // Common Mastercard test
  /^4000000000000\d{3}$/, // Stripe test pattern
  /^4\d{3}000000000\d{3}$/, // Generic test pattern
];

/**
 * Check if a card number is a known test card
 * @param cardNumber - The credit card number to check (with or without spaces/dashes)
 * @returns true if the card is a test card, false otherwise
 */
export function isTestCard(cardNumber: string): boolean {
  if (!cardNumber) return false;
  
  // Clean the card number (remove spaces, dashes, etc.)
  const cleanNumber = cardNumber.replace(/\D/g, '');
  
  // Check against known test card numbers
  if (TEST_CARD_NUMBERS.has(cleanNumber)) {
    return true;
  }
  
  // Check against test card patterns
  for (const pattern of TEST_CARD_PATTERNS) {
    if (pattern.test(cleanNumber)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Check if we're in a production environment
 * @returns true if in production, false otherwise
 */
export function isProductionEnvironment(): boolean {
  // Server-side check
  if (typeof window === 'undefined') {
    return process.env.NODE_ENV === 'production' || 
           process.env.AUTHORIZENET_ENVIRONMENT === 'production';
  }
  
  // Client-side check
  return process.env.NODE_ENV === 'production' || 
         process.env.NEXT_PUBLIC_AUTHORIZENET_ENVIRONMENT === 'production' ||
         window.location.hostname === 'vinclearance.com' ||
         window.location.hostname.includes('vinclearance.com');
}

/**
 * Validate a credit card number and block test cards in production
 * @param cardNumber - The credit card number to validate
 * @returns Object with validation result and error message if applicable
 */
export function validateCardNumber(cardNumber: string): {
  isValid: boolean;
  error?: string;
  isTestCard?: boolean;
} {
  if (!cardNumber) {
    return { isValid: false, error: 'Card number is required' };
  }
  
  const cleanNumber = cardNumber.replace(/\D/g, '');
  
  // Check length
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return { isValid: false, error: 'Card number must be between 13 and 19 digits' };
  }
  
  // Check for test cards in production
  const isTest = isTestCard(cleanNumber);
  if (isProductionEnvironment() && isTest) {
    return { 
      isValid: false, 
      error: 'Test credit card numbers are not allowed in production. Please use a real credit card.',
      isTestCard: true
    };
  }
  
  // Luhn algorithm validation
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
  
  const isValidLuhn = sum % 10 === 0;
  
  if (!isValidLuhn) {
    return { isValid: false, error: 'Invalid credit card number' };
  }
  
  return { isValid: true, isTestCard: isTest };
}

/**
 * Get a masked version of the card number for logging
 * @param cardNumber - The credit card number to mask
 * @returns Masked card number (e.g., "****-****-****-1234")
 */
export function maskCardNumber(cardNumber: string): string {
  const cleanNumber = cardNumber.replace(/\D/g, '');
  if (cleanNumber.length < 4) {
    return '****';
  }
  
  const last4 = cleanNumber.slice(-4);
  const masked = '*'.repeat(Math.max(0, cleanNumber.length - 4));
  
  // Format with dashes for readability
  if (cleanNumber.length === 16) {
    return `${masked.slice(0, 4)}-${masked.slice(4, 8)}-${masked.slice(8, 12)}-${last4}`;
  } else if (cleanNumber.length === 15) {
    return `${masked.slice(0, 4)}-${masked.slice(4, 10)}-${masked.slice(10, 11)}-${last4}`;
  } else {
    return `${masked}-${last4}`;
  }
}

/**
 * Log test card detection for security monitoring
 * @param cardNumber - The card number that was detected as a test card
 * @param context - Additional context for the log
 */
export function logTestCardDetection(cardNumber: string, context: Record<string, any> = {}): void {
  const maskedCard = maskCardNumber(cardNumber);
  
  console.warn('🚫 Test card blocked in production:', {
    cardNumber: maskedCard,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    authorizenetEnv: process.env.AUTHORIZENET_ENVIRONMENT,
    ...context
  });
  
  // In a real application, you might want to send this to a security monitoring service
  // Example: securityMonitoring.logSuspiciousActivity('test_card_blocked', { ... });
}
