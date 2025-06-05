import { NextRequest, NextResponse } from 'next/server';
import { paymentService, vehicleReportService } from '@/lib/services';
import { secureLog, secureError } from '@/lib/utils/secureLogging';

/**
 * POST /api/payments/authorizenet-details
 * Get Authorize.Net payment details for thank-you page
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body manually (no validation middleware)
    const body = await request.json();

    secureLog('Fetching Authorize.Net payment details:', {
      paymentId: body?.paymentId,
      hasBody: !!body,
    });

    // Validate required fields
    if (!body?.paymentId) {
      secureError('Missing payment ID in request');
      return NextResponse.json(
        {
          success: false,
          error: 'Payment ID is required',
        },
        { status: 400 }
      );
    }

    // Find the payment record by ID
    const payment = await paymentService.findById(parseInt(body.paymentId, 10));

    if (!payment) {
      secureError('Payment not found:', { paymentId: body.paymentId });
      return NextResponse.json(
        {
          success: false,
          error: 'Payment not found',
        },
        { status: 404 }
      );
    }

    // Get the associated report details
    const report = await vehicleReportService.findById(payment.reportId);

    if (!report) {
      secureError('Report not found for payment:', {
        paymentId: body.paymentId,
        reportId: payment.reportId
      });
      return NextResponse.json(
        {
          success: false,
          error: 'Report not found',
        },
        { status: 404 }
      );
    }

    // Helper function to get estimated processing time
    const getEstimatedProcessingTime = (reportTypeCode?: string): string => {
      switch (reportTypeCode) {
        case 'basic':
          return '5-10 minutes';
        case 'premium':
          return '10-15 minutes';
        case 'comprehensive':
          return '15-20 minutes';
        default:
          return '10-20 minutes';
      }
    };

    // Create payment details response
    const paymentDetails = {
      sessionId: payment.id.toString(),
      paymentStatus: 'complete',
      paymentVerified: true,
      transactionId: payment.transactionId || payment.id.toString(),
      amount: payment.amount,
      currency: payment.currency,
      customerEmail: report.user?.email || payment.customerEmail || '',
      customerName: payment.customerName || `${report.user?.firstName || ''} ${report.user?.lastName || ''}`.trim() || 'Valued Customer',
      vin: report.vin,
      reportType: report.reportType?.name || 'Vehicle History Report',
      reportId: report.id,
      reportStatus: report.status,
      paymentDate: payment.createdAt.toISOString(),
      estimatedProcessingTime: getEstimatedProcessingTime(report.reportType?.code),
      paymentMethod: 'authorizenet',
    };

    secureLog('Authorize.Net payment details retrieved successfully:', {
      paymentId: payment.id,
      transactionId: payment.transactionId,
      amount: payment.amount,
      currency: payment.currency,
      reportId: report.id,
      vin: report.vin,
    });

    return NextResponse.json({
      success: true,
      data: paymentDetails,
    }, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

  } catch (error) {
    secureError('Error fetching Authorize.Net payment details:', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch payment details',
      },
      { status: 500 }
    );
  }
}
