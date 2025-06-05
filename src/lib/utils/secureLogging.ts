/**
 * Secure Logging Utilities
 * 
 * This module provides utilities for secure logging that automatically
 * masks sensitive payment data to ensure PCI DSS compliance.
 */

// List of sensitive fields that should never be logged in plain text
const SENSITIVE_FIELDS = [
  'cardNumber',
  'cardCode',
  'cvv',
  'cvc',
  'expirationMonth',
  'expirationYear',
  'expirationDate',
  'password',
  'token',
  'secret',
  'key',
  'pin',
  'ssn',
  'socialSecurityNumber',
  'bankAccount',
  'routingNumber',
  'accountNumber',
];

// Patterns to detect sensitive data in strings
const SENSITIVE_PATTERNS = [
  // Credit card numbers (13-19 digits, with or without spaces/dashes)
  { pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{3,4}\b/g, replacement: '**** **** **** ****' },
  // CVV codes (3-4 digits)
  { pattern: /\b\d{3,4}\b(?=.*(?:cvv|cvc|security|code))/gi, replacement: '***' },
  // Expiration dates (MM/YY or MM/YYYY)
  { pattern: /\b(0[1-9]|1[0-2])\/(\d{2}|\d{4})\b/g, replacement: 'MM/YY' },
  // Social Security Numbers
  { pattern: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: 'XXX-XX-XXXX' },
];

/**
 * Masks sensitive data in a string
 */
export function maskSensitiveString(str: string): string {
  if (typeof str !== 'string') return str;
  
  let maskedStr = str;
  
  // Apply pattern-based masking
  SENSITIVE_PATTERNS.forEach(({ pattern, replacement }) => {
    maskedStr = maskedStr.replace(pattern, replacement);
  });
  
  return maskedStr;
}

/**
 * Masks sensitive fields in an object
 */
export function maskSensitiveData(data: any): any {
  if (data === null || data === undefined) {
    return data;
  }
  
  if (typeof data === 'string') {
    return maskSensitiveString(data);
  }
  
  if (typeof data === 'number' || typeof data === 'boolean') {
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(item => maskSensitiveData(item));
  }
  
  if (typeof data === 'object') {
    const maskedData: any = {};
    
    for (const [key, value] of Object.entries(data)) {
      const lowerKey = key.toLowerCase();
      
      // Check if this field is sensitive
      const isSensitive = SENSITIVE_FIELDS.some(field => 
        lowerKey.includes(field.toLowerCase())
      );
      
      if (isSensitive) {
        // Mask sensitive fields
        if (typeof value === 'string') {
          if (lowerKey.includes('card') && value.length >= 13) {
            // Credit card number - show only last 4 digits
            maskedData[key] = `****-****-****-${value.slice(-4)}`;
          } else if (lowerKey.includes('cvv') || lowerKey.includes('cvc') || lowerKey.includes('code')) {
            // CVV/CVC - completely mask
            maskedData[key] = '***';
          } else if (lowerKey.includes('expir')) {
            // Expiration date - mask format
            maskedData[key] = 'MM/YY';
          } else {
            // Other sensitive fields - mask completely
            maskedData[key] = '*'.repeat(Math.min(value.length, 8));
          }
        } else {
          maskedData[key] = '[MASKED]';
        }
      } else {
        // Recursively process non-sensitive fields
        maskedData[key] = maskSensitiveData(value);
      }
    }
    
    return maskedData;
  }
  
  return data;
}

/**
 * Secure console.log that automatically masks sensitive data
 */
export function secureLog(message: string, data?: any): void {
  if (data) {
    const maskedData = maskSensitiveData(data);
    console.log(message, maskedData);
  } else {
    console.log(maskSensitiveString(message));
  }
}

/**
 * Secure console.error that automatically masks sensitive data
 */
export function secureError(message: string, data?: any): void {
  if (data) {
    const maskedData = maskSensitiveData(data);
    console.error(message, maskedData);
  } else {
    console.error(maskSensitiveString(message));
  }
}

/**
 * Secure console.warn that automatically masks sensitive data
 */
export function secureWarn(message: string, data?: any): void {
  if (data) {
    const maskedData = maskSensitiveData(data);
    console.warn(message, maskedData);
  } else {
    console.warn(maskSensitiveString(message));
  }
}

/**
 * Creates a safe object for logging payment transactions
 * Only includes non-sensitive metadata
 */
export function createSafePaymentLog(paymentData: any): any {
  return {
    amount: paymentData.amount,
    currency: paymentData.currency,
    email: paymentData.email,
    reportId: paymentData.reportId,
    userId: paymentData.userId,
    firstName: paymentData.firstName,
    lastName: paymentData.lastName,
    city: paymentData.city,
    state: paymentData.state,
    country: paymentData.country,
    timestamp: new Date().toISOString(),
    // Mask card number if present
    cardLast4: paymentData.cardNumber ? `****-${paymentData.cardNumber.slice(-4)}` : undefined,
  };
}

/**
 * Creates a safe object for logging transaction results
 */
export function createSafeTransactionLog(result: any): any {
  return {
    success: result.success,
    transactionId: result.transactionId,
    authCode: result.authCode,
    responseCode: result.responseCode,
    amount: result.amount,
    currency: result.currency,
    status: result.status,
    timestamp: new Date().toISOString(),
    // Never log sensitive data
  };
}

/**
 * Environment-aware logging - only log in development
 */
export function devLog(message: string, data?: any): void {
  if (process.env.NODE_ENV === 'development') {
    secureLog(message, data);
  }
}

/**
 * Production-safe error logging
 */
export function prodError(message: string, error?: any): void {
  // In production, log errors but mask any sensitive data
  const safeError = error ? maskSensitiveData(error) : undefined;
  console.error(`[PROD ERROR] ${message}`, safeError);
}
