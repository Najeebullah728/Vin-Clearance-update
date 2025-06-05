import { NextRequest, NextResponse } from 'next/server';
import { reportDeliveryService } from '@/lib/services/reportDeliveryService';

/**
 * POST /api/admin/reports/auto-deliver
 * Automatically mark all completed reports as delivered and send confirmation emails
 * Protected route - only accessible by admin users
 */
export async function POST(request: NextRequest) {
  try {
    console.log('Starting auto-delivery process via API');

    // Run the auto-delivery process
    const results = await reportDeliveryService.autoDeliverCompletedReports();

    // Return the results
    return NextResponse.json({
      success: true,
      message: `Auto-delivery completed: ${results.delivered}/${results.processed} reports delivered`,
      data: {
        processed: results.processed,
        delivered: results.delivered,
        errors: results.errors,
        hasErrors: results.errors.length > 0
      }
    });

  } catch (error: any) {
    console.error('Error in auto-delivery API:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to run auto-delivery process',
        details: [{ 
          field: 'autoDelivery', 
          message: process.env.NODE_ENV === 'development' ? error.message : 'Auto-delivery process failed'
        }]
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/admin/reports/auto-deliver
 * Get delivery statistics
 */
export async function GET(request: NextRequest) {
  try {
    console.log('Getting delivery statistics via API');

    // Get delivery statistics
    const stats = await reportDeliveryService.getDeliveryStats();

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error: any) {
    console.error('Error getting delivery statistics:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get delivery statistics',
        details: [{ 
          field: 'stats', 
          message: process.env.NODE_ENV === 'development' ? error.message : 'Statistics retrieval failed'
        }]
      },
      { status: 500 }
    );
  }
}
