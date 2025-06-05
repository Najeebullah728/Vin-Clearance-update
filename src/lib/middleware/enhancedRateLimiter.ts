import { NextRequest } from 'next/server';

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  keyGenerator?: (request: NextRequest) => string; // Custom key generator
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
  blockDuration?: number; // How long to block after limit exceeded (in ms)
  progressiveDelay?: boolean; // Increase delay with each violation
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetTime: number;
  headers: Record<string, string>;
  isBlocked?: boolean;
  blockUntil?: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
  violations: number;
  blockedUntil?: number;
  firstRequest: number;
}

// In-memory store for rate limiting (use Redis in production)
const store = new Map<string, RateLimitEntry>();

// Cleanup expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of store.entries()) {
    if (value.resetTime < now && (!value.blockedUntil || value.blockedUntil < now)) {
      store.delete(key);
    }
  }
}, 5 * 60 * 1000);

export class EnhancedRateLimiter {
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = {
      blockDuration: 5 * 60 * 1000, // 5 minutes default block
      progressiveDelay: true,
      ...config,
    };
  }

  async check(request: NextRequest): Promise<RateLimitResult> {
    const key = this.config.keyGenerator 
      ? this.config.keyGenerator(request)
      : this.getDefaultKey(request);

    const now = Date.now();
    let entry = store.get(key);

    // Initialize entry if it doesn't exist
    if (!entry) {
      entry = {
        count: 0,
        resetTime: now + this.config.windowMs,
        violations: 0,
        firstRequest: now,
      };
      store.set(key, entry);
    }

    // Check if currently blocked
    if (entry.blockedUntil && entry.blockedUntil > now) {
      const headers = {
        'X-RateLimit-Limit': this.config.maxRequests.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': Math.ceil(entry.resetTime / 1000).toString(),
        'X-RateLimit-Blocked-Until': Math.ceil(entry.blockedUntil / 1000).toString(),
        'Retry-After': Math.ceil((entry.blockedUntil - now) / 1000).toString(),
      };

      return {
        success: false,
        limit: this.config.maxRequests,
        remaining: 0,
        resetTime: entry.resetTime,
        headers,
        isBlocked: true,
        blockUntil: entry.blockedUntil,
      };
    }

    // Reset window if expired
    if (entry.resetTime < now) {
      entry.count = 0;
      entry.resetTime = now + this.config.windowMs;
      entry.firstRequest = now;
    }

    entry.count++;
    const remaining = Math.max(0, this.config.maxRequests - entry.count);
    const success = entry.count <= this.config.maxRequests;

    // Handle rate limit violation
    if (!success) {
      entry.violations++;
      
      if (this.config.blockDuration) {
        const blockMultiplier = this.config.progressiveDelay ? entry.violations : 1;
        entry.blockedUntil = now + (this.config.blockDuration * blockMultiplier);
      }
    }

    const headers = {
      'X-RateLimit-Limit': this.config.maxRequests.toString(),
      'X-RateLimit-Remaining': remaining.toString(),
      'X-RateLimit-Reset': Math.ceil(entry.resetTime / 1000).toString(),
      'X-RateLimit-Violations': entry.violations.toString(),
    };

    if (!success) {
      headers['Retry-After'] = Math.ceil((entry.resetTime - now) / 1000).toString();
      if (entry.blockedUntil) {
        headers['X-RateLimit-Blocked-Until'] = Math.ceil(entry.blockedUntil / 1000).toString();
      }
    }

    return {
      success,
      limit: this.config.maxRequests,
      remaining,
      resetTime: entry.resetTime,
      headers,
      isBlocked: !!entry.blockedUntil && entry.blockedUntil > now,
      blockUntil: entry.blockedUntil,
    };
  }

  private getDefaultKey(request: NextRequest): string {
    // Use IP address as default key
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.ip || 'unknown';
    return `rate_limit:${ip}`;
  }

  // Method to manually reset rate limit for a key
  reset(request: NextRequest): void {
    const key = this.config.keyGenerator 
      ? this.config.keyGenerator(request)
      : this.getDefaultKey(request);
    store.delete(key);
  }

  // Method to get current status without incrementing
  getStatus(request: NextRequest): RateLimitEntry | null {
    const key = this.config.keyGenerator 
      ? this.config.keyGenerator(request)
      : this.getDefaultKey(request);
    return store.get(key) || null;
  }
}

// Enhanced predefined rate limiters for different use cases
export const authRateLimiter = new EnhancedRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 attempts per 15 minutes
  blockDuration: 30 * 60 * 1000, // 30 minutes block
  progressiveDelay: true,
  keyGenerator: (request) => {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || request.ip || 'unknown';
    return `auth:${ip}`;
  },
});

export const apiRateLimiter = new EnhancedRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
  blockDuration: 5 * 60 * 1000, // 5 minutes block
});

export const paymentRateLimiter = new EnhancedRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10, // 10 payment attempts per minute
  blockDuration: 15 * 60 * 1000, // 15 minutes block
  progressiveDelay: true,
  keyGenerator: (request) => {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || request.ip || 'unknown';
    return `payment:${ip}`;
  },
});

export const reportRateLimiter = new EnhancedRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 20, // 20 report requests per minute
  blockDuration: 10 * 60 * 1000, // 10 minutes block
});

// Aggressive rate limiter for suspicious activity
export const suspiciousActivityRateLimiter = new EnhancedRateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  maxRequests: 3, // 3 attempts per 5 minutes
  blockDuration: 60 * 60 * 1000, // 1 hour block
  progressiveDelay: true,
});

// Form submission rate limiter
export const formSubmissionRateLimiter = new EnhancedRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 5, // 5 form submissions per minute
  blockDuration: 2 * 60 * 1000, // 2 minutes block
});
