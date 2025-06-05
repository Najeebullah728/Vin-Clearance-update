import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError, ZodSchema } from 'zod';
import { secureLog, secureError, maskSensitiveData } from '@/lib/utils/secureLogging';

// Validation error response type
export interface ValidationErrorResponse {
  success: false;
  error: string;
  details: {
    field: string;
    message: string;
  }[];
}

// Success response type
export interface ValidationSuccessResponse<T> {
  success: true;
  data: T;
}

export type ValidationResponse<T> = ValidationErrorResponse | ValidationSuccessResponse<T>;

/**
 * Validates request body against a Zod schema
 */
export async function validateRequestBody<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): Promise<ValidationResponse<T>> {
  try {
    const body = await request.json();

    // SECURITY: Never log raw request body - it may contain sensitive payment data
    // Instead, log only safe metadata
    secureLog('Request body received for validation:', {
      hasData: !!body,
      fieldCount: body ? Object.keys(body).length : 0,
      method: request.method,
      url: request.url.split('?')[0], // Remove query params
    });

    const validatedData = schema.parse(body);
    secureLog('Validation successful for request body');

    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        error: 'Validation failed',
        details: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      };
    }

    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: 'Invalid JSON format',
        details: [{ field: 'body', message: 'Request body must be valid JSON' }],
      };
    }

    return {
      success: false,
      error: 'Request validation failed',
      details: [{ field: 'unknown', message: 'An unexpected error occurred' }],
    };
  }
}

/**
 * Validates query parameters against a Zod schema
 */
export function validateQueryParams<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): ValidationResponse<T> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const queryObject: Record<string, string | string[]> = {};

    // Convert URLSearchParams to object
    for (const [key, value] of searchParams.entries()) {
      if (queryObject[key]) {
        // Handle multiple values for the same key
        if (Array.isArray(queryObject[key])) {
          (queryObject[key] as string[]).push(value);
        } else {
          queryObject[key] = [queryObject[key] as string, value];
        }
      } else {
        queryObject[key] = value;
      }
    }

    const validatedData = schema.parse(queryObject);

    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        error: 'Query parameter validation failed',
        details: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      };
    }

    return {
      success: false,
      error: 'Query parameter validation failed',
      details: [{ field: 'unknown', message: 'An unexpected error occurred' }],
    };
  }
}

/**
 * Validates path parameters against a Zod schema
 */
export function validatePathParams<T>(
  params: Record<string, string | string[]>,
  schema: ZodSchema<T>
): ValidationResponse<T> {
  try {
    const validatedData = schema.parse(params);

    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        error: 'Path parameter validation failed',
        details: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      };
    }

    return {
      success: false,
      error: 'Path parameter validation failed',
      details: [{ field: 'unknown', message: 'An unexpected error occurred' }],
    };
  }
}

/**
 * Creates a validation error response
 */
export function createValidationErrorResponse(
  validationResult: ValidationErrorResponse,
  status: number = 400
): NextResponse {
  return NextResponse.json(validationResult, { status });
}

/**
 * Higher-order function to create validated API handlers
 */
export function withValidation<TBody = any, TQuery = any, TParams = any>(
  handler: (
    request: NextRequest,
    context: {
      body?: TBody;
      query?: TQuery;
      params?: TParams;
    }
  ) => Promise<NextResponse>,
  schemas: {
    body?: ZodSchema<TBody>;
    query?: ZodSchema<TQuery>;
    params?: ZodSchema<TParams>;
  } = {}
) {
  return async (
    request: NextRequest,
    context: { params?: Record<string, string | string[]> } = {}
  ): Promise<NextResponse> => {
    const validationContext: {
      body?: TBody;
      query?: TQuery;
      params?: TParams;
    } = {};

    // Validate request body if schema provided
    if (schemas.body && (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH')) {
      const bodyValidation = await validateRequestBody(request, schemas.body);
      if (!bodyValidation.success) {
        secureError('Validation failed for request body:', {
          error: bodyValidation.error,
          details: bodyValidation.details,
          method: request.method,
          url: request.url.split('?')[0], // Remove query params for security
        });
        return createValidationErrorResponse(bodyValidation);
      }
      validationContext.body = bodyValidation.data;
    }

    // Validate query parameters if schema provided
    if (schemas.query) {
      const queryValidation = validateQueryParams(request, schemas.query);
      if (!queryValidation.success) {
        return createValidationErrorResponse(queryValidation);
      }
      validationContext.query = queryValidation.data;
    }

    // Validate path parameters if schema provided
    if (schemas.params && context.params) {
      const paramsValidation = validatePathParams(context.params, schemas.params);
      if (!paramsValidation.success) {
        return createValidationErrorResponse(paramsValidation);
      }
      validationContext.params = paramsValidation.data;
    }

    // Call the original handler with validated data
    return handler(request, validationContext);
  };
}

/**
 * Sanitizes user input to prevent XSS attacks
 */
export function sanitizeInput(input: string): string {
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
}

/**
 * Validates and sanitizes form data
 */
export async function validateFormData<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): Promise<ValidationResponse<T>> {
  try {
    const formData = await request.formData();
    const formObject: Record<string, any> = {};

    // Convert FormData to object
    for (const [key, value] of formData.entries()) {
      if (formObject[key]) {
        // Handle multiple values for the same key
        if (Array.isArray(formObject[key])) {
          formObject[key].push(value);
        } else {
          formObject[key] = [formObject[key], value];
        }
      } else {
        formObject[key] = value;
      }
    }

    const validatedData = schema.parse(formObject);

    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        error: 'Form validation failed',
        details: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      };
    }

    return {
      success: false,
      error: 'Form validation failed',
      details: [{ field: 'unknown', message: 'An unexpected error occurred' }],
    };
  }
}
