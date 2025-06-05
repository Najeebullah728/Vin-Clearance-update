import { NextRequest, NextResponse } from 'next/server';
import Payment, { PaymentData, PaymentStatus } from '@/lib/db/models/Payment';
import VehicleReport from '@/lib/db/models/VehicleReport';

interface Params {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/payments/[id]
 * Get a payment by ID
 */
export async function GET(request: NextRequest, { params }: Params) {
  try {
    // Ensure params is properly awaited
    const { id } = await params;
    const detailed = request.nextUrl.searchParams.get('detailed') === 'true';

    let payment;

    if (detailed) {
      payment = await Payment.getDetailedPayment(Number(id));
    } else {
      payment = await Payment.findById(id);
    }

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ payment });
  } catch (error) {
    const { id } = await params;
    console.error(`Error fetching payment with ID ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch payment' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/payments/[id]
 * Update a payment
 */
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    // Ensure params is properly awaited
    const { id } = await params;
    const data = await request.json();

    // Check if payment exists
    const existingPayment = await Payment.findById(id);
    if (!existingPayment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    // Update the payment
    const affectedRows = await Payment.updatePayment(Number(id), data as Partial<PaymentData>);

    return NextResponse.json({
      message: 'Payment updated successfully',
      affectedRows
    });
  } catch (error) {
    const { id } = await params;
    console.error(`Error updating payment with ID ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to update payment' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/payments/[id]
 * Update a payment status
 */
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    // Ensure params is properly awaited
    const { id } = await params;
    const data = await request.json();

    // Check if payment exists
    const existingPayment = await Payment.findById(id);
    if (!existingPayment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    if (!data.status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    // Update the payment status
    const affectedRows = await Payment.updateStatus(
      Number(id),
      data.status as PaymentStatus,
      data.reason
    );

    // If payment status is updated to completed, update the report status
    if (data.status === 'completed' && existingPayment.status !== 'completed') {
      await VehicleReport.updateStatus(existingPayment.reportId, 'processing');
    }

    // If payment status is updated to refunded, update the report status
    if (data.status === 'refunded' && existingPayment.status !== 'refunded') {
      await VehicleReport.updateStatus(existingPayment.reportId, 'failed');
    }

    return NextResponse.json({
      message: `Payment status updated to ${data.status}`,
      affectedRows
    });
  } catch (error) {
    const { id } = await params;
    console.error(`Error updating payment status with ID ${id}:`, error);
    return NextResponse.json(
      { error: 'Failed to update payment status' },
      { status: 500 }
    );
  }
}
