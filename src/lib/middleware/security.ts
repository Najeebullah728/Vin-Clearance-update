import { NextRequest, NextResponse } from 'next/server';
import { securityHeaders, validateIPAddress, checkRateLimit } from '@/lib/security/inputSanitization';

/**
 * Comprehensive security middleware for API routes
 */

interface SecurityConfig {
  enableCSRF?: boolean;
  enableCORS?: boolean;
  allowedOrigins?: string[];
  enableIPValidation?: boolean;
  enableRateLimit?: boolean;
  rateLimitConfig?: {
    maxAttempts: number;
    windowMs: number;
  };
  enableRequestSizeLimit?: boolean;
  maxRequestSize?: number;
  enableSecurityHeaders?: boolean;
  customHeaders?: Record<string, string>;
}

const defaultConfig: SecurityConfig = {
  enableCSRF: true,
  enableCORS: true,
  allowedOrigins: [
    'http://localhost:3000',
    'https://localhost:3000',
    'https://vinclearance.com'
  ],
  enableIPValidation: true,
  enableRateLimit: true,
  rateLimitConfig: {
    maxAttempts: 100,
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
  enableRequestSizeLimit: true,
  maxRequestSize: 10 * 1024 * 1024, // 10MB
  enableSecurityHeaders: true,
};

export class SecurityMiddleware {
  private config: SecurityConfig;

  constructor(config: Partial<SecurityConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
  }

  async handle(request: NextRequest): Promise<NextResponse | null> {
    try {
      // 1. IP Validation
      if (this.config.enableIPValidation) {
        const ipCheck = this.validateIP(request);
        if (ipCheck) return ipCheck;
      }

      // 2. Rate Limiting
      if (this.config.enableRateLimit) {
        const rateLimitCheck = this.checkRateLimit(request);
        if (rateLimitCheck) return rateLimitCheck;
      }

      // 3. Request Size Validation
      if (this.config.enableRequestSizeLimit) {
        const sizeCheck = this.validateRequestSize(request);
        if (sizeCheck) return sizeCheck;
      }

      // 4. CORS Validation
      if (this.config.enableCORS) {
        const corsCheck = this.validateCORS(request);
        if (corsCheck) return corsCheck;
      }

      // 5. CSRF Protection
      if (this.config.enableCSRF && this.isStateChangingMethod(request.method)) {
        const csrfCheck = this.validateCSRF(request);
        if (csrfCheck) return csrfCheck;
      }

      return null; // All checks passed
    } catch (error) {
      console.error('Security middleware error:', error);
      return NextResponse.json(
        { error: 'Security validation failed' },
        { status: 500 }
      );
    }
  }

  private validateIP(request: NextRequest): NextResponse | null {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : request.ip;

    if (!ip || !validateIPAddress(ip)) {
      return NextResponse.json(
        { error: 'Invalid IP address' },
        { status: 400 }
      );
    }

    // Check for suspicious IP patterns
    if (this.isSuspiciousIP(ip)) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    return null;
  }

  private isSuspiciousIP(ip: string): boolean {
    // Add logic to check against known malicious IP lists
    // This is a simplified example
    const suspiciousPatterns = [
      /^10\./, // Private networks (if not expected)
      /^192\.168\./, // Private networks (if not expected)
      /^172\.(1[6-9]|2[0-9]|3[01])\./, // Private networks (if not expected)
    ];

    // Only block private IPs if we're in production and not expecting them
    if (process.env.NODE_ENV === 'production') {
      return suspiciousPatterns.some(pattern => pattern.test(ip));
    }

    return false;
  }

  private checkRateLimit(request: NextRequest): NextResponse | null {
    if (!this.config.rateLimitConfig) return null;

    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : request.ip || 'unknown';

    const { allowed, remaining, resetTime } = checkRateLimit(
      ip,
      this.config.rateLimitConfig.maxAttempts,
      this.config.rateLimitConfig.windowMs
    );

    if (!allowed) {
      const response = NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );

      response.headers.set('X-RateLimit-Limit', this.config.rateLimitConfig.maxAttempts.toString());
      response.headers.set('X-RateLimit-Remaining', remaining.toString());
      response.headers.set('X-RateLimit-Reset', Math.ceil(resetTime / 1000).toString());
      response.headers.set('Retry-After', Math.ceil((resetTime - Date.now()) / 1000).toString());

      return response;
    }

    return null;
  }

  private validateRequestSize(request: NextRequest): NextResponse | null {
    const contentLength = request.headers.get('content-length');

    if (contentLength) {
      const size = parseInt(contentLength, 10);
      if (size > (this.config.maxRequestSize || 10 * 1024 * 1024)) {
        return NextResponse.json(
          { error: 'Request too large' },
          { status: 413 }
        );
      }
    }

    return null;
  }

  private validateCORS(request: NextRequest): NextResponse | null {
    const origin = request.headers.get('origin');

    if (origin && this.config.allowedOrigins) {
      if (!this.config.allowedOrigins.includes(origin)) {
        return NextResponse.json(
          { error: 'CORS policy violation' },
          { status: 403 }
        );
      }
    }

    return null;
  }

  private validateCSRF(request: NextRequest): NextResponse | null {
    const csrfToken = request.headers.get('x-csrf-token') ||
                     request.headers.get('csrf-token');

    if (!csrfToken) {
      return NextResponse.json(
        { error: 'CSRF token missing' },
        { status: 403 }
      );
    }

    // Validate CSRF token (implement your token validation logic)
    if (!this.isValidCSRFToken(csrfToken)) {
      return NextResponse.json(
        { error: 'Invalid CSRF token' },
        { status: 403 }
      );
    }

    return null;
  }

  private isValidCSRFToken(token: string): boolean {
    // Implement CSRF token validation
    // This is a simplified example - use proper token validation in production
    return token.length >= 32 && /^[a-zA-Z0-9]+$/.test(token);
  }

  private isStateChangingMethod(method: string): boolean {
    return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase());
  }

  /**
   * Add security headers to response
   */
  addSecurityHeaders(response: NextResponse): NextResponse {
    if (!this.config.enableSecurityHeaders) return response;

    // Add default security headers
    Object.entries(securityHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    // Add custom headers
    if (this.config.customHeaders) {
      Object.entries(this.config.customHeaders).forEach(([key, value]) => {
        response.headers.set(key, value);
      });
    }

    return response;
  }

  /**
   * Handle CORS preflight requests
   */
  handleCORSPreflight(request: NextRequest): NextResponse | null {
    if (request.method !== 'OPTIONS') return null;

    const origin = request.headers.get('origin');

    if (!origin || !this.config.allowedOrigins?.includes(origin)) {
      return new NextResponse(null, { status: 403 });
    }

    const response = new NextResponse(null, { status: 200 });

    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token');
    response.headers.set('Access-Control-Max-Age', '86400');
    response.headers.set('Access-Control-Allow-Credentials', 'true');

    return response;
  }
}

// Pre-configured security middleware instances
export const apiSecurityMiddleware = new SecurityMiddleware({
  enableCSRF: true,
  enableCORS: true,
  enableRateLimit: true,
  rateLimitConfig: {
    maxAttempts: 100,
    windowMs: 15 * 60 * 1000,
  },
});

export const authSecurityMiddleware = new SecurityMiddleware({
  enableCSRF: true,
  enableCORS: true,
  enableRateLimit: true,
  rateLimitConfig: {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
  },
});

export const paymentSecurityMiddleware = new SecurityMiddleware({
  enableCSRF: true,
  enableCORS: true,
  enableRateLimit: true,
  rateLimitConfig: {
    maxAttempts: 10,
    windowMs: 60 * 60 * 1000, // 1 hour
  },
  maxRequestSize: 1024 * 1024, // 1MB for payment requests
});

export const adminSecurityMiddleware = new SecurityMiddleware({
  enableCSRF: true,
  enableCORS: true,
  enableRateLimit: true,
  rateLimitConfig: {
    maxAttempts: 200,
    windowMs: 15 * 60 * 1000,
  },
});

/**
 * Utility function to apply security middleware to API routes
 */
export function withSecurity(
  handler: (req: NextRequest) => Promise<NextResponse>,
  middleware: SecurityMiddleware = apiSecurityMiddleware
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    // Handle CORS preflight
    const preflightResponse = middleware.handleCORSPreflight(req);
    if (preflightResponse) {
      return middleware.addSecurityHeaders(preflightResponse);
    }

    // Apply security checks
    const securityResponse = await middleware.handle(req);
    if (securityResponse) {
      return middleware.addSecurityHeaders(securityResponse);
    }

    // Execute the actual handler
    const response = await handler(req);

    // Add security headers to the response
    return middleware.addSecurityHeaders(response);
  };
}
