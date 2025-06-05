import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

/**
 * CSRF Token Management
 * Provides secure CSRF token generation and validation
 */
export class CSRFManager {
  private static readonly TOKEN_LENGTH = 32;
  private static readonly COOKIE_NAME = 'csrf-token';
  private static readonly HEADER_NAME = 'x-csrf-token';

  /**
   * Generate a new CSRF token
   */
  static generateToken(): string {
    return crypto.randomBytes(this.TOKEN_LENGTH).toString('hex');
  }

  /**
   * Set CSRF token in cookie
   */
  static async setTokenCookie(token: string): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set({
      name: this.COOKIE_NAME,
      value: token,
      httpOnly: false, // Must be accessible to JavaScript for AJAX requests
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    });
  }

  /**
   * Get CSRF token from cookie
   */
  static async getTokenFromCookie(): Promise<string | null> {
    try {
      const cookieStore = await cookies();
      const tokenCookie = cookieStore.get(this.COOKIE_NAME);
      return tokenCookie?.value || null;
    } catch (error) {
      console.error('Error getting CSRF token from cookie:', error);
      return null;
    }
  }

  /**
   * Get CSRF token from request headers
   */
  static getTokenFromRequest(request: NextRequest): string | null {
    return request.headers.get(this.HEADER_NAME) || 
           request.headers.get('csrf-token') || 
           null;
  }

  /**
   * Validate CSRF token
   */
  static async validateToken(request: NextRequest): Promise<{
    valid: boolean;
    error?: string;
  }> {
    try {
      // Get token from request header
      const requestToken = this.getTokenFromRequest(request);
      if (!requestToken) {
        return {
          valid: false,
          error: 'CSRF token missing from request headers'
        };
      }

      // Get token from cookie
      const cookieToken = await this.getTokenFromCookie();
      if (!cookieToken) {
        return {
          valid: false,
          error: 'CSRF token missing from cookie'
        };
      }

      // Compare tokens using constant-time comparison
      if (!this.constantTimeCompare(requestToken, cookieToken)) {
        return {
          valid: false,
          error: 'CSRF token mismatch'
        };
      }

      // Validate token format
      if (!this.isValidTokenFormat(requestToken)) {
        return {
          valid: false,
          error: 'Invalid CSRF token format'
        };
      }

      return { valid: true };
    } catch (error) {
      console.error('CSRF token validation error:', error);
      return {
        valid: false,
        error: 'CSRF token validation failed'
      };
    }
  }

  /**
   * Constant-time string comparison to prevent timing attacks
   */
  private static constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }

  /**
   * Validate token format
   */
  private static isValidTokenFormat(token: string): boolean {
    return token.length === this.TOKEN_LENGTH * 2 && // hex encoding doubles length
           /^[a-f0-9]+$/i.test(token);
  }

  /**
   * Generate and set a new CSRF token
   */
  static async generateAndSetToken(): Promise<string> {
    const token = this.generateToken();
    await this.setTokenCookie(token);
    return token;
  }

  /**
   * Middleware to validate CSRF token for state-changing requests
   */
  static async validateCSRFMiddleware(request: NextRequest): Promise<NextResponse | null> {
    // Only validate CSRF for state-changing methods
    const stateChangingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
    if (!stateChangingMethods.includes(request.method)) {
      return null; // No validation needed for safe methods
    }

    const validation = await this.validateToken(request);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: 'CSRF validation failed',
          details: validation.error,
          code: 'CSRF_VALIDATION_FAILED'
        },
        { status: 403 }
      );
    }

    return null; // Validation passed
  }
}

/**
 * API endpoint to get CSRF token
 */
export async function getCSRFToken(): Promise<{ token: string }> {
  const token = await CSRFManager.generateAndSetToken();
  return { token };
}

/**
 * Higher-order function to add CSRF protection to API routes
 */
export function withCSRFProtection<T = any>(
  handler: (request: NextRequest, ...args: any[]) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: any[]): Promise<NextResponse> => {
    // Validate CSRF token
    const csrfValidation = await CSRFManager.validateCSRFMiddleware(request);
    if (csrfValidation) {
      return csrfValidation; // Return CSRF validation error
    }

    // Execute the handler
    return await handler(request, ...args);
  };
}

export default CSRFManager;
