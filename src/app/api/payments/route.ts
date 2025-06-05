import { NextRequest, NextResponse } from 'next/server';
import { paymentService, vehicleReportService, reportTypeService } from '@/lib/services';
import { PaymentStatus } from '@/lib/services/paymentService';

/**
 * GET /api/payments
 * Get all payments or filter by query parameters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const reportId = searchParams.get('reportId');
    const status = searchParams.get('status');

    let payments;

    if (userId) {
      payments = await paymentService.findByUserId(parseInt(userId, 10));
    } else if (reportId) {
      payments = await paymentService.findByReportId(parseInt(reportId, 10));
    } else if (status) {
      payments = await paymentService.findByStatus(status as PaymentStatus);
    } else {
      payments = await paymentService.findAll();
    }

    return NextResponse.json({
      payments,
      count: payments.length
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payments' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/payments
 * Create a new payment
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.reportId || !data.paymentMethod) {
      return NextResponse.json(
        { error: 'Report ID and payment method are required' },
        { status: 400 }
      );
    }

    // If userId is not provided, we'll use the report's userId

    // Check if report exists
    const report = await vehicleReportService.findById(parseInt(data.reportId, 10));
    if (!report) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Get report type to determine price
    const reportType = await reportTypeService.findById(report.reportTypeId);
    if (!reportType) {
      return NextResponse.json(
        { error: 'Report type not found' },
        { status: 404 }
      );
    }

    // Get userId from data or from the report
    const userId = data.userId ? parseInt(data.userId, 10) : report.userId;

    // Ensure we have a valid userId
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required and could not be determined from the report' },
        { status: 400 }
      );
    }

    // Create the payment
    const paymentData = {
      user: {
        connect: { id: userId }
      },
      report: {
        connect: { id: parseInt(data.reportId, 10) }
      },
      amount: data.amount || reportType.price,
      currency: data.currency || reportType.currency || 'USD',
      paymentMethod: data.paymentMethod,
      transactionId: data.transactionId,
      status: data.status || 'pending'
    };

    const newPayment = await paymentService.create(paymentData);

    // If payment is completed, update report status to processing
    if (paymentData.status === 'completed') {
      await vehicleReportService.updateStatus(parseInt(data.reportId, 10), 'processing');
    }

    return NextResponse.json(
      {
        message: 'Payment created successfully',
        paymentId: newPayment.id
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    );
  }
}
