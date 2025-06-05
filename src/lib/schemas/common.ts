import { z } from 'zod';

// Common validation patterns
export const emailSchema = z
  .string()
  .email('Please enter a valid email address')
  .min(1, 'Email is required')
  .max(255, 'Email must be less than 255 characters')
  .transform((email) => email.toLowerCase().trim());

export const phoneSchema = z
  .string()
  .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
  .optional()
  .or(z.literal(''));

export const vinSchema = z
  .string()
  .min(17, 'VIN must be exactly 17 characters')
  .max(17, 'VIN must be exactly 17 characters')
  .transform((vin) => vin.toUpperCase().trim())
  .pipe(z.string().regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'VIN contains invalid characters (I, O, Q not allowed)'));

export const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(100, 'Name must be less than 100 characters')
  .regex(/^[a-zA-Z\s\-'\.]+$/, 'Name contains invalid characters')
  .transform((name) => name.trim());

export const addressSchema = z
  .string()
  .max(255, 'Address must be less than 255 characters')
  .optional()
  .or(z.literal(''));

export const citySchema = z
  .string()
  .max(100, 'City must be less than 100 characters')
  .optional()
  .or(z.literal(''));

export const stateSchema = z
  .string()
  .max(50, 'State must be less than 50 characters')
  .optional()
  .or(z.literal(''));

export const zipCodeSchema = z
  .string()
  .regex(/^[0-9]{5}(-[0-9]{4})?$/, 'Please enter a valid ZIP code')
  .optional()
  .or(z.literal(''));

export const countrySchema = z
  .string()
  .length(2, 'Country code must be 2 characters')
  .regex(/^[A-Z]{2}$/, 'Invalid country code')
  .default('US');

export const currencySchema = z
  .string()
  .length(3, 'Currency code must be 3 characters')
  .regex(/^[A-Z]{3}$/, 'Invalid currency code')
  .default('USD');

export const amountSchema = z
  .number()
  .positive('Amount must be positive')
  .max(99999.99, 'Amount is too large')
  .multipleOf(0.01, 'Amount must have at most 2 decimal places');

export const idSchema = z
  .number()
  .int('ID must be an integer')
  .positive('ID must be positive');

export const stringIdSchema = z
  .string()
  .regex(/^\d+$/, 'ID must be a number')
  .transform((val) => parseInt(val, 10))
  .pipe(idSchema);

export const paginationSchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a number')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(1, 'Page must be at least 1'))
    .default('1'),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a number')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(1, 'Limit must be at least 1').max(100, 'Limit must be at most 100'))
    .default('10'),
  sortBy: z
    .string()
    .max(50, 'Sort field name too long')
    .optional(),
  sortOrder: z
    .enum(['asc', 'desc'])
    .default('asc'),
});

// Enhanced VIN validation with more comprehensive checks
export const enhancedVinSchema = z
  .string()
  .min(17, 'VIN must be exactly 17 characters')
  .max(17, 'VIN must be exactly 17 characters')
  .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'VIN contains invalid characters (I, O, Q not allowed)')
  .refine((vin) => {
    // Check digit validation (simplified)
    const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
    const values: Record<string, number> = {
      'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7, 'H': 8,
      'J': 1, 'K': 2, 'L': 3, 'M': 4, 'N': 5, 'P': 7, 'R': 9,
      'S': 2, 'T': 3, 'U': 4, 'V': 5, 'W': 6, 'X': 7, 'Y': 8, 'Z': 9,
      '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9
    };

    let sum = 0;
    for (let i = 0; i < 17; i++) {
      if (i !== 8) { // Skip check digit position
        sum += (values[vin[i]] || 0) * weights[i];
      }
    }

    const checkDigit = sum % 11;
    const expectedCheckDigit = checkDigit === 10 ? 'X' : checkDigit.toString();

    return vin[8] === expectedCheckDigit;
  }, 'Invalid VIN check digit')
  .transform((vin) => vin.toUpperCase().trim());

// Credit card validation schemas
export const creditCardNumberSchema = z
  .string()
  .regex(/^\d{13,19}$/, 'Credit card number must be 13-19 digits')
  .refine((cardNumber) => {
    // Luhn algorithm validation
    let sum = 0;
    let isEven = false;

    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber[i]);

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
  }, 'Invalid credit card number');

export const creditCardExpirySchema = z
  .string()
  .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Expiry date must be in MM/YY format')
  .refine((expiry) => {
    const [month, year] = expiry.split('/');
    const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
    const now = new Date();
    return expiryDate > now;
  }, 'Card has expired');

export const creditCardCvvSchema = z
  .string()
  .regex(/^\d{3,4}$/, 'CVV must be 3 or 4 digits');

// Password strength validation
export const passwordStrengthSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be less than 128 characters')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character');

// Enhanced phone validation with international support
export const internationalPhoneSchema = z
  .string()
  .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid international phone number')
  .optional()
  .or(z.literal(''));

// Sanitization helpers with DOMPurify integration
export const sanitizeHtml = (input: string): string => {
  // Basic sanitization for server-side (DOMPurify will be used client-side)
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .replace(/data:/gi, '') // Remove data URLs
    .replace(/vbscript:/gi, '') // Remove VBScript
    .trim();
};

export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>'"&]/g, (match) => {
      const entities: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '&': '&amp;',
      };
      return entities[match] || match;
    })
    .trim();
};

// SQL injection prevention
export const sqlSafeString = z
  .string()
  .refine((val) => {
    const sqlKeywords = /\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b/gi;
    return !sqlKeywords.test(val);
  }, 'Input contains potentially harmful content');

// XSS prevention
export const xssSafeString = z
  .string()
  .refine((val) => {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
    ];
    return !xssPatterns.some(pattern => pattern.test(val));
  }, 'Input contains potentially harmful content');

// Common response schemas
export const successResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.any().optional(),
});

export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  details: z.any().optional(),
});

export const apiResponseSchema = z.union([successResponseSchema, errorResponseSchema]);
