import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory store for rate limiting
// In a production environment, you would use Redis or another distributed store
interface RateLimitStore {
  [ip: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

// Configuration
const MAX_REQUESTS = 5; // Maximum number of requests allowed
const WINDOW_MS = 60 * 1000; // Time window in milliseconds (1 minute)

/**
 * Rate limiter middleware for API routes
 * Limits the number of requests from a single IP address within a time window
 */
export function rateLimiter(req: NextRequest) {
  // Get the client's IP address
  const ip = req.headers.get('x-forwarded-for') || 
             req.headers.get('x-real-ip') || 
             '127.0.0.1';
  
  const now = Date.now();
  
  // Initialize or get the rate limit data for this IP
  if (!store[ip]) {
    store[ip] = {
      count: 0,
      resetTime: now + WINDOW_MS,
    };
  }
  
  // If the reset time has passed, reset the counter
  if (now > store[ip].resetTime) {
    store[ip] = {
      count: 0,
      resetTime: now + WINDOW_MS,
    };
  }
  
  // Increment the request count
  store[ip].count++;
  
  // Check if the request count exceeds the limit
  if (store[ip].count > MAX_REQUESTS) {
    // Calculate remaining time until reset
    const remainingTime = Math.ceil((store[ip].resetTime - now) / 1000);
    
    // Return a rate limit exceeded response
    return NextResponse.json(
      { 
        error: 'Too many requests, please try again later.',
        retryAfter: remainingTime
      },
      { 
        status: 429,
        headers: {
          'Retry-After': remainingTime.toString(),
          'X-RateLimit-Limit': MAX_REQUESTS.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': Math.ceil(store[ip].resetTime / 1000).toString(),
        }
      }
    );
  }
  
  // If not rate limited, return headers with rate limit info
  return {
    headers: {
      'X-RateLimit-Limit': MAX_REQUESTS.toString(),
      'X-RateLimit-Remaining': (MAX_REQUESTS - store[ip].count).toString(),
      'X-RateLimit-Reset': Math.ceil(store[ip].resetTime / 1000).toString(),
    }
  };
}

// Clean up old entries periodically to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const ip in store) {
    if (now > store[ip].resetTime + WINDOW_MS) {
      delete store[ip];
    }
  }
}, WINDOW_MS);
