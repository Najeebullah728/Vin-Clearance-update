import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export interface ErrorResponse {
  error: string;
  message: string;
  details?: any;
  statusCode: number;
}

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429);
    this.name = 'RateLimitError';
  }
}

/**
 * Centralized error handler for API routes
 */
export function handleApiError(error: unknown): NextResponse {
  if (process.env.NODE_ENV === 'development') {
    console.error('API Error:', error);
  }

  // Handle known application errors
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.name,
        message: error.message,
        statusCode: error.statusCode,
      },
      { status: error.statusCode }
    );
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'ValidationError',
        message: 'Invalid input data',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        })),
        statusCode: 400,
      },
      { status: 400 }
    );
  }

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return NextResponse.json(
          {
            error: 'ConflictError',
            message: 'A record with this data already exists',
            statusCode: 409,
          },
          { status: 409 }
        );
      case 'P2025':
        return NextResponse.json(
          {
            error: 'NotFoundError',
            message: 'Record not found',
            statusCode: 404,
          },
          { status: 404 }
        );
      default:
        return NextResponse.json(
          {
            error: 'DatabaseError',
            message: 'Database operation failed',
            statusCode: 500,
          },
          { status: 500 }
        );
    }
  }

  // Handle generic errors
  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: 'InternalServerError',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
        statusCode: 500,
      },
      { status: 500 }
    );
  }

  // Fallback for unknown errors
  return NextResponse.json(
    {
      error: 'UnknownError',
      message: 'An unexpected error occurred',
      statusCode: 500,
    },
    { status: 500 }
  );
}

/**
 * Error boundary for React components
 */
export function handleClientError(error: unknown, context?: string): void {
  if (process.env.NODE_ENV === 'development') {
    console.error(`Client Error${context ? ` in ${context}` : ''}:`, error);
  }

  // In production, send errors to a logging service
  if (process.env.NODE_ENV === 'production') {
    // Send to logging service (e.g., Sentry, LogRocket, etc.)
    // logErrorToService(error, context);
  }
}

/**
 * Async error wrapper for API routes
 */
export function asyncHandler(
  fn: (req: any, context?: any) => Promise<NextResponse>
) {
  return async (req: any, context?: any): Promise<NextResponse> => {
    try {
      return await fn(req, context);
    } catch (error) {
      return handleApiError(error);
    }
  };
}

/**
 * Error logger utility
 */
export function logError(error: unknown, context?: string, metadata?: any): void {
  const timestamp = new Date().toISOString();
  const errorInfo = {
    timestamp,
    context,
    metadata,
    error: error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: error.stack,
    } : error,
  };

  if (process.env.NODE_ENV === 'development') {
    console.error('Error Log:', JSON.stringify(errorInfo, null, 2));
  }

  // In production, send to external logging service
  if (process.env.NODE_ENV === 'production') {
    // Send to logging service
  }
}
