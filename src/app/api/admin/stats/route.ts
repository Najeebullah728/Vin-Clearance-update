import { NextRequest, NextResponse } from 'next/server';
import { adminService } from '@/lib/services';

/**
 * GET /api/admin/stats
 * Get admin dashboard statistics
 */
export async function GET(request: NextRequest) {
  try {
    // Get dashboard statistics
    const stats = await adminService.getStats();

    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error fetching admin stats:', error);
    }
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch admin statistics',
        details: process.env.NODE_ENV === 'development' && error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
