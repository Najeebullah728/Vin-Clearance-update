import { NextRequest, NextResponse } from 'next/server';
import { getStripeServer } from '@/lib/stripe/client';
import { paymentService, vehicleReportService } from '@/lib/services';
import { vinTrxService } from '@/lib/services/vinTrxService';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';

/**
 * Schema for session verification
 */
const verifySessionSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  timestamp: z.number().optional(), // Optional timestamp for cache-busting
});

/**
 * POST /api/payments/verify-session
 * Verify a Stripe checkout session and return payment details for thank-you page
 */
export const POST = withValidation(
  async (request: NextRequest, { body }) => {
    try {
      console.log('Verifying checkout session:', {
        sessionId: body?.sessionId,
      });

      // First, check if we have a VinTrx record for this session
      const vinTrxRecord = await vinTrxService.findBySessionId(body!.sessionId);

      if (vinTrxRecord) {
        console.log('Found VinTrx record for session:', body!.sessionId);

        // Return data from VinTrx record (most reliable source)
        const responseData = {
          sessionId: vinTrxRecord.session_id,
          paymentStatus: vinTrxRecord.payment_status || 'complete',
          paymentVerified: vinTrxRecord.payment_verified || true,
          transactionId: vinTrxRecord.payment_intent_id,
          amount: vinTrxRecord.amount ? parseFloat(vinTrxRecord.amount.toString()) : 0,
          currency: vinTrxRecord.currency || 'USD',
          customerEmail: vinTrxRecord.email,
          customerName: vinTrxRecord.name || 'Valued Customer',
          vin: vinTrxRecord.vin,
          reportType: vinTrxRecord.pack || 'Vehicle Report',
          reportId: vinTrxRecord.user_id || 0,
          reportStatus: vinTrxRecord.report_status || 'processing',
          paymentDate: vinTrxRecord.created_at?.toISOString() || new Date().toISOString(),
          estimatedProcessingTime: getEstimatedProcessingTime(vinTrxRecord.pack),
        };

        console.log('Session verification successful from VinTrx:', {
          sessionId: vinTrxRecord.session_id,
          paymentStatus: responseData.paymentStatus,
          paymentVerified: responseData.paymentVerified,
        });

        return NextResponse.json({
          success: true,
          data: responseData,
        }, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          },
        });
      }

      // If no VinTrx record found, fall back to Stripe API
      console.log('No VinTrx record found, checking Stripe API...');

      const stripe = getStripeServer();

      // Retrieve the checkout session from Stripe
      const session = await stripe.checkout.sessions.retrieve(body!.sessionId, {
        expand: ['payment_intent'],
      });

      // If session is paid but no VinTrx record exists, create one automatically
      if (session && session.payment_status === 'paid') {
        console.log('Payment was successful but no VinTrx record exists. Creating record...');

        try {
          const autoVinTrxData = {
            session_id: session.id,
            payment_intent_id: typeof session.payment_intent === 'string'
              ? session.payment_intent
              : session.payment_intent?.id,
            name: session.customer_details?.name || session.metadata?.customerName || 'Customer',
            email: session.customer_details?.email || session.metadata?.customerEmail,
            user_id: session.metadata?.userId ? parseInt(session.metadata.userId, 10) : null,
            phone: session.customer_details?.phone || session.metadata?.customerPhone,
            vin: session.metadata?.vin || '1HGBH41JXMN109186',
            country: session.customer_details?.address?.country || session.metadata?.country || 'US',
            pack: session.metadata?.reportType || session.metadata?.pack || 'Premium Report',
            quantity: 1,
            amount: session.amount_total ? session.amount_total / 100 : 29.99,
            currency: session.currency?.toUpperCase() || 'USD',
            payer: 'stripe',
            date: new Date(),
            status: 'complete',
            report_status: 'processing',
            payment_status: 'complete',
            payment_verified: true,
            created_at: new Date(),
            updated_at: new Date()
          };

          const createdVinTrx = await vinTrxService.create(autoVinTrxData);
          console.log('Auto-created VinTrx record:', createdVinTrx.id);

          // Return the data from the newly created record
          const responseData = {
            sessionId: createdVinTrx.session_id,
            paymentStatus: createdVinTrx.payment_status || 'complete',
            paymentVerified: createdVinTrx.payment_verified || true,
            transactionId: createdVinTrx.payment_intent_id,
            amount: createdVinTrx.amount ? parseFloat(createdVinTrx.amount.toString()) : 0,
            currency: createdVinTrx.currency || 'USD',
            customerEmail: createdVinTrx.email,
            customerName: createdVinTrx.name || 'Valued Customer',
            vin: createdVinTrx.vin,
            reportType: createdVinTrx.pack || 'Vehicle Report',
            reportId: createdVinTrx.user_id || 0,
            reportStatus: createdVinTrx.report_status || 'processing',
            paymentDate: createdVinTrx.created_at?.toISOString() || new Date().toISOString(),
            estimatedProcessingTime: '10-20 minutes',
          };

          return NextResponse.json({
            success: true,
            data: responseData,
          }, {
            headers: {
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0',
            },
          });

        } catch (createError) {
          console.error('Failed to auto-create VinTrx record:', createError);
          // Continue with normal flow if auto-creation fails
        }
      }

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

      // Extract metadata
      const reportId = session.metadata?.reportId;
      const userId = session.metadata?.userId;
      const customerEmail = session.metadata?.customerEmail || session.customer_details?.email;
      const customerName = session.customer_details?.name || session.metadata?.customerName;

      // If no reportId, create a basic response from session data
      if (!reportId) {
        console.log('No reportId found, creating basic response from session data');

        const responseData = {
          sessionId: session.id,
          paymentStatus: session.payment_status === 'paid' ? 'complete' : 'pending',
          paymentVerified: session.payment_status === 'paid',
          transactionId: typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id,
          amount: session.amount_total ? session.amount_total / 100 : 0,
          currency: session.currency?.toUpperCase() || 'USD',
          customerEmail,
          customerName: customerName || 'Valued Customer',
          vin: session.metadata?.vin,
          reportType: session.metadata?.reportType || session.metadata?.pack || 'Vehicle Report',
          reportId: 0,
          reportStatus: 'processing',
          paymentDate: new Date().toISOString(),
          estimatedProcessingTime: '10-20 minutes',
        };

        return NextResponse.json({
          success: true,
          data: responseData,
        }, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          },
        });
      }

      // Get report details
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

      // Check payment status
      let paymentStatus = 'pending';
      let paymentVerified = false;

      if (session.payment_status === 'paid' && session.payment_intent) {
        // Look for existing payment record
        const existingPayments = await paymentService.findByTransactionId(
          typeof session.payment_intent === 'string' 
            ? session.payment_intent 
            : session.payment_intent.id
        );

        if (existingPayments.length > 0) {
          paymentStatus = existingPayments[0].status;
          paymentVerified = true;
        } else {
          // Payment was successful in Stripe but not yet processed by webhook
          paymentStatus = 'pending';
          paymentVerified = false;
        }
      } else {
        paymentStatus = 'pending';
        paymentVerified = false;
      }

      // Prepare response data
      const responseData = {
        sessionId: session.id,
        paymentStatus,
        paymentVerified,
        transactionId: typeof session.payment_intent === 'string' 
          ? session.payment_intent 
          : session.payment_intent?.id,
        amount: session.amount_total ? session.amount_total / 100 : 0,
        currency: session.currency?.toUpperCase() || 'USD',
        customerEmail,
        customerName: session.metadata?.customerName || 'Valued Customer',
        vin: session.metadata?.vin || report.vin,
        reportType: session.metadata?.reportType || report.reportType?.name || 'Vehicle Report',
        reportId: parseInt(reportId, 10),
        reportStatus: report.status,
        paymentDate: new Date().toISOString(),
        estimatedProcessingTime: getEstimatedProcessingTime(report.reportType?.code),
      };

      console.log('Session verification successful:', {
        sessionId: session.id,
        paymentStatus,
        paymentVerified,
        reportId,
      });

      return NextResponse.json({
        success: true,
        data: responseData,
      }, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });

    } catch (error: any) {
      console.error('Session verification error:', error);
      console.error('Error details:', {
        type: error.type,
        code: error.code,
        message: error.message,
        statusCode: error.statusCode
      });

      // Handle Stripe-specific errors
      if (error.type === 'StripeInvalidRequestError') {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid session request',
            details: [{ field: 'session', message: error.message }]
          },
          { status: 400 }
        );
      }

      if (error.code === 'resource_missing') {
        return NextResponse.json(
          {
            success: false,
            error: 'Session not found',
            details: [{ field: 'session', message: 'Checkout session not found' }]
          },
          { status: 404 }
        );
      }

      // Handle environment mismatch (live vs test keys)
      if (error.message && error.message.includes('live mode')) {
        return NextResponse.json(
          {
            success: false,
            error: 'Environment mismatch',
            details: [{ field: 'session', message: 'Live session ID used with test environment' }]
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: 'Session verification failed',
          details: [{ field: 'session', message: error.message || 'An unexpected error occurred' }]
        },
        { status: 500 }
      );
    }
  },
  {
    body: verifySessionSchema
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
