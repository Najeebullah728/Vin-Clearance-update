import { NextRequest, NextResponse } from 'next/server';
import { getStripeServer } from '@/lib/stripe/client';
import { paymentService, vehicleReportService } from '@/lib/services';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';
import { secureLog, secureError } from '@/lib/utils/secureLogging';

/**
 * Schema for payment verification
 */
const verifyPaymentSchema = z.object({
  sessionId: z.string().optional(),
  paymentIntentId: z.string().optional(),
  paymentIntentClientSecret: z.string().optional(),
}).refine(
  (data) => data.sessionId || data.paymentIntentId || data.paymentIntentClientSecret,
  {
    message: "Either sessionId, paymentIntentId, or paymentIntentClientSecret must be provided",
    path: ["sessionId"],
  }
);

/**
 * POST /api/payments/verify
 * Verify a Stripe payment and return payment details
 */
export const POST = withValidation(
  async (request: NextRequest, { body }) => {
    try {
      secureLog('Verifying payment:', {
        hasSessionId: !!body?.sessionId,
        hasPaymentIntentId: !!body?.paymentIntentId,
        hasClientSecret: !!body?.paymentIntentClientSecret,
      });

      const stripe = getStripeServer();
      let paymentIntent;
      let session;

      // Handle Checkout Session verification (preferred method)
      if (body?.sessionId) {
        session = await stripe.checkout.sessions.retrieve(body.sessionId, {
          expand: ['payment_intent'],
        });

        if (!session) {
          return NextResponse.json(
            {
              success: false,
              error: 'Checkout session not found',
              details: [{ field: 'session', message: 'Invalid session ID' }]
            },
            { status: 404 }
          );
        }

        // Check session status
        if (session.payment_status !== 'paid') {
          return NextResponse.json(
            {
              success: false,
              error: 'Payment not completed',
              details: [{
                field: 'payment',
                message: `Payment status: ${session.payment_status}`
              }]
            },
            { status: 400 }
          );
        }

        paymentIntent = session.payment_intent as any;
      } else {
        // Fallback to Payment Intent verification (for backward compatibility)
        if (body?.paymentIntentId) {
          paymentIntent = await stripe.paymentIntents.retrieve(body.paymentIntentId);
        } else if (body?.paymentIntentClientSecret) {
          // Extract payment intent ID from client secret
          const paymentIntentId = body.paymentIntentClientSecret.split('_secret_')[0];
          paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        }

        if (!paymentIntent) {
          return NextResponse.json(
            {
              success: false,
              error: 'Payment intent not found',
              details: [{ field: 'payment', message: 'Invalid payment information' }]
            },
            { status: 404 }
          );
        }

        // Check payment status
        if (paymentIntent.status !== 'succeeded') {
          return NextResponse.json(
            {
              success: false,
              error: 'Payment not completed',
              details: [{
                field: 'payment',
                message: `Payment status: ${paymentIntent.status}`
              }]
            },
            { status: 400 }
          );
        }
      }

      // Get metadata from session or payment intent
      const metadata = session?.metadata || paymentIntent.metadata || {};
      const reportId = metadata.reportId;
      const userId = metadata.userId;
      const customerEmail = metadata.customerEmail || session?.customer_details?.email;
      const vin = metadata.vin;
      const reportType = metadata.reportType;

      if (!reportId) {
        return NextResponse.json(
          {
            success: false,
            error: 'Missing report information',
            details: [{ field: 'payment', message: 'Report ID not found in payment metadata' }]
          },
          { status: 400 }
        );
      }

      // Verify report exists
      const report = await vehicleReportService.findById(parseInt(reportId, 10));
      if (!report) {
        return NextResponse.json(
          {
            success: false,
            error: 'Report not found',
            details: [{ field: 'report', message: 'Associated report not found' }]
          },
          { status: 404 }
        );
      }

      // Check if payment record already exists
      const existingPayments = await paymentService.findByTransactionId(paymentIntent.id);
      
      if (existingPayments.length === 0) {
        // Create payment record if it doesn't exist
        const paymentData = {
          user: {
            connect: { id: parseInt(userId || '1', 10) }
          },
          report: {
            connect: { id: parseInt(reportId, 10) }
          },
          amount: paymentIntent.amount / 100, // Convert from cents
          currency: paymentIntent.currency.toUpperCase(),
          paymentMethod: 'stripe',
          transactionId: paymentIntent.id,
          status: 'completed'
        };

        await paymentService.create(paymentData);
        secureLog('Created payment record for verified payment');

        // Update report status to processing
        await vehicleReportService.updateStatus(parseInt(reportId, 10), 'processing');
        secureLog('Updated report status to processing');
      }

      // Return enhanced payment details
      const paymentDetails = {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        reportId: parseInt(reportId, 10),
        customerEmail: customerEmail || paymentIntent.receipt_email || '',
        vin: vin || report.vin,
        reportType: reportType || report.reportType?.name || 'Vehicle Report',
        createdAt: new Date(paymentIntent.created * 1000).toISOString(),
        // Additional details for enhanced success page
        reportStatus: report.status || 'processing',
        estimatedProcessingTime: getEstimatedProcessingTime(report.reportType?.code),
        customerName: metadata.customerName || `${report.user?.firstName || ''} ${report.user?.lastName || ''}`.trim() || 'Valued Customer',
        emailSent: false, // Will be updated by email service
      };

      secureLog('Payment verification successful:', {
        paymentId: paymentDetails.id,
        amount: paymentDetails.amount,
        reportId: paymentDetails.reportId,
      });

      return NextResponse.json({
        success: true,
        data: paymentDetails
      });

    } catch (error: any) {
      console.error('Payment verification error:', error);

      // Handle Stripe-specific errors
      if (error.type === 'StripeInvalidRequestError') {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid payment request',
            details: [{ field: 'payment', message: error.message }]
          },
          { status: 400 }
        );
      }

      if (error.code === 'resource_missing') {
        return NextResponse.json(
          {
            success: false,
            error: 'Payment not found',
            details: [{ field: 'payment', message: 'Payment intent not found' }]
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: 'Payment verification failed',
          details: [{ field: 'payment', message: 'An unexpected error occurred' }]
        },
        { status: 500 }
      );
    }
  },
  {
    body: verifyPaymentSchema
  }
);

/**
 * Get estimated processing time based on report type
 */
function getEstimatedProcessingTime(reportTypeCode?: string): string {
  switch (reportTypeCode) {
    case 'basic':
      return '1-2 minutes';
    case 'standard':
      return '2-3 minutes';
    case 'premium':
      return '3-5 minutes';
    case 'comprehensive':
      return '5-10 minutes';
    default:
      return '1-3 minutes';
  }
}
