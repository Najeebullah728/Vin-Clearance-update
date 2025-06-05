import { NextRequest, NextResponse } from 'next/server';
import { paymentAnalyticsSchema } from '@/lib/schemas';
import paymentAnalyticsService from '@/lib/services/paymentAnalyticsService';

/**
 * GET /api/admin/analytics/payments
 * Get payment analytics data
 */
export async function GET(request: NextRequest) {
  try {
    // Extract query parameters from URL
    const { searchParams } = new URL(request.url);
    const query = {
      dateFrom: searchParams.get('dateFrom') || '',
      dateTo: searchParams.get('dateTo') || '',
      groupBy: searchParams.get('groupBy') || 'day',
    };

    // Validate query parameters
    const validation = paymentAnalyticsSchema.safeParse(query);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          details: validation.error.errors,
        },
        { status: 400 }
      );
    }

    const validatedData = validation.data;
    const dateFrom = new Date(validatedData.dateFrom);
    const dateTo = new Date(validatedData.dateTo);
    const groupBy = validatedData.groupBy;

    // Validate date range
    if (dateFrom > dateTo) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid date range',
          details: [{ field: 'dateFrom', message: 'Start date must be before end date' }],
        },
        { status: 400 }
      );
    }

    // Check if date range is not too large (max 2 years)
    const maxDate = new Date(dateFrom);
    maxDate.setFullYear(maxDate.getFullYear() + 2);
    if (dateTo > maxDate) {
      return NextResponse.json(
        {
          success: false,
          error: 'Date range too large',
          details: [{ field: 'dateTo', message: 'Date range cannot exceed 2 years' }],
        },
        { status: 400 }
      );
    }

    const analytics = await paymentAnalyticsService.getAnalytics(dateFrom, dateTo, groupBy);

    return NextResponse.json({
      success: true,
      data: analytics,
      meta: {
        dateFrom: dateFrom.toISOString(),
        dateTo: dateTo.toISOString(),
        groupBy,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching payment analytics:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch payment analytics',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
