import { NextRequest, NextResponse } from 'next/server';
import { CSRFManager } from '@/lib/security/csrf';

/**
 * GET /api/csrf-token
 * Get a CSRF token for making authenticated requests
 * Simplified version without security middleware to avoid conflicts
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const token = await CSRFManager.generateAndSetToken();

    return NextResponse.json({
      success: true,
      data: { token },
      message: 'CSRF token generated successfully'
    });
  } catch (error) {
    console.error('Error generating CSRF token:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate CSRF token',
        code: 'CSRF_GENERATION_FAILED'
      },
      { status: 500 }
    );
  }
}
