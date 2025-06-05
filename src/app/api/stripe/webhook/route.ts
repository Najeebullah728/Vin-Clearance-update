import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import stripeService from '@/lib/services/stripeService';
import { paymentService, vehicleReportService } from '@/lib/services';
import { vinTrxService } from '@/lib/services/vinTrxService';
import { emailService } from '@/lib/services/emailService';
import { realTimeNotificationService } from '@/lib/services/realTimeNotificationService';
import prisma from '@/lib/prisma';
import { STRIPE_WEBHOOK_CONFIG } from '@/lib/stripe/client';
import { secureLog, secureError } from '@/lib/utils/secureLogging';

/**
 * POST /api/stripe/webhook
 * Handle Stripe webhook events
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature');

    if (!signature) {
      secureError('Missing Stripe signature');
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    if (!STRIPE_WEBHOOK_CONFIG.secret) {
      secureError('Missing Stripe webhook secret');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    // Verify webhook signature
    let event;
    try {
      event = stripeService.verifyWebhookSignature(
        body,
        signature,
        STRIPE_WEBHOOK_CONFIG.secret
      );
    } catch (error: any) {
      secureError('Webhook signature verification failed:', { error: error.message });
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    secureLog('Stripe webhook event received:', {
      type: event.type,
      id: event.id,
      created: event.created
    });

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;

      case 'checkout.session.expired':
        await handleCheckoutSessionExpired(event.data.object);
        break;

      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;

      case 'payment_intent.canceled':
        await handlePaymentCanceled(event.data.object);
        break;

      case 'payment_intent.requires_action':
        await handlePaymentRequiresAction(event.data.object);
        break;

      case 'payment_method.attached':
        await handlePaymentMethodAttached(event.data.object);
        break;

      case 'charge.dispute.created':
        await handleChargeDispute(event.data.object);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;

      case 'customer.created':
        await handleCustomerCreated(event.data.object);
        break;

      default:
        secureLog(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });

  } catch (error: any) {
    secureError('Stripe webhook processing error:', { error: error.message });
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

/**
 * Handle checkout session completed
 */
async function handleCheckoutSessionCompleted(session: any) {
  try {
    console.log('Processing checkout session completed:', {
      id: session.id,
      payment_status: session.payment_status,
      amount_total: session.amount_total,
      currency: session.currency,
      customer_email: session.customer_details?.email
    });

    // Only process if payment was successful
    if (session.payment_status !== 'paid') {
      console.log('Checkout session not paid, skipping processing');
      return;
    }

    const reportId = session.metadata?.reportId;
    const userId = session.metadata?.userId;
    const customerEmail = session.metadata?.customerEmail || session.customer_details?.email;
    const customerName = session.customer_details?.name || session.metadata?.customerName;

    // Validate essential data
    if (!customerEmail) {
      console.error('Missing customer email in checkout session:', {
        session_id: session.id,
        customer_details: session.customer_details
      });
      return;
    }

    // Check for idempotency - prevent duplicate records
    const existingVinTrx = await vinTrxService.findBySessionId(session.id);
    if (existingVinTrx) {
      console.log('VinTrx record already exists for session:', session.id);

      // Update existing record to mark as verified
      await vinTrxService.update(existingVinTrx.id, {
        payment_verified: true,
        payment_status: 'complete'
      });
      console.log('Updated existing VinTrx record as verified');
      return;
    }

    // Create comprehensive VinTrx record with all Stripe data (always create this)
    const vinTrxData = {
      session_id: session.id,
      payment_intent_id: session.payment_intent,
      name: customerName,
      email: customerEmail,
      user_id: userId ? parseInt(userId, 10) : null,
      phone: session.metadata?.customerPhone || session.customer_details?.phone,
      vin: session.metadata?.vin,
      country: session.metadata?.country || session.customer_details?.address?.country,
      pack: session.metadata?.reportType || session.metadata?.pack,
      quantity: 1,
      amount: session.amount_total / 100, // Convert from cents to dollars
      currency: session.currency.toUpperCase(),
      payer: 'stripe',
      date: new Date(),
      status: 'complete',
      report_status: 'processing',
      payment_status: 'complete',
      payment_verified: true
    };

    // Handle existing payment system integration if reportId exists
    if (reportId) {
      // Check if payment record already exists
      const existingPayments = await paymentService.findByTransactionId(session.payment_intent);

      if (existingPayments.length === 0) {
        // Create payment record with "complete" status
        const paymentData = {
          user: {
            connect: { id: parseInt(userId || '1', 10) }
          },
          report: {
            connect: { id: parseInt(reportId, 10) }
          },
          amount: session.amount_total / 100, // Convert from cents
          currency: session.currency.toUpperCase(),
          paymentMethod: 'stripe_checkout',
          transactionId: session.payment_intent,
          status: 'complete'
        };

        await paymentService.create(paymentData);
        console.log('Created payment record for checkout session');
      } else {
        // Update existing payment status to "complete"
        await paymentService.updateStatus(existingPayments[0].id, 'complete');
        console.log('Updated existing payment status to complete');
      }

      // Get report details to enhance VinTrx data
      const report = await vehicleReportService.findById(parseInt(reportId, 10));
      if (report) {
        // Fill in missing data from report if available
        vinTrxData.name = vinTrxData.name || `${report.user?.firstName || ''} ${report.user?.lastName || ''}`.trim();
        vinTrxData.phone = vinTrxData.phone || report.user?.phone;
        vinTrxData.vin = vinTrxData.vin || report.vin;
        vinTrxData.country = vinTrxData.country || report.user?.country;
        vinTrxData.pack = vinTrxData.pack || report.reportType?.name;
      }

      // Update report status to processing
      await vehicleReportService.updateStatus(parseInt(reportId, 10), 'processing');
      console.log('Updated report status to processing');
    }

    // Validate essential data before creating record
    if (!vinTrxData.email) {
      throw new Error('Customer email is required for VinTrx record');
    }

    const newVinTrx = await vinTrxService.create(vinTrxData);
    console.log('Created VinTrx record for successful payment:', {
      id: newVinTrx.id,
      session_id: session.id,
      email: customerEmail,
      amount: vinTrxData.amount,
      currency: vinTrxData.currency
    });

    // Send payment confirmation email
    await sendPaymentConfirmationEmail(session, reportId, userId);

    // Send real-time notification to admins
    try {
      await realTimeNotificationService.notifyPaymentCompletion({
        userId: parseInt(userId || '1', 10),
        paymentId: session.payment_intent,
        vin: vinTrxData.vin || 'Unknown',
        amount: vinTrxData.amount,
        reportType: vinTrxData.pack || 'Vehicle Report',
        reportUrl: reportId ? `/admin/reports/${reportId}` : undefined,
      });
    } catch (notificationError) {
      console.error('Failed to send payment notification:', notificationError);
      // Don't fail the webhook if notification fails
    }

    // TODO: Trigger report generation process here
    // This could be a queue job, webhook to external service, etc.

  } catch (error) {
    console.error('Error handling checkout session completed:', error);
  }
}

/**
 * Handle checkout session expired
 */
async function handleCheckoutSessionExpired(session: any) {
  try {
    console.log('Processing checkout session expired:', {
      id: session.id,
      expires_at: session.expires_at
    });

    const reportId = session.metadata?.reportId;

    if (reportId) {
      // Update report status to indicate session expired
      await vehicleReportService.updateStatus(parseInt(reportId, 10), 'failed');
      console.log('Updated report status to failed due to expired session');
    }

  } catch (error) {
    console.error('Error handling checkout session expired:', error);
  }
}

/**
 * Handle successful payment (for backward compatibility)
 */
async function handlePaymentSucceeded(paymentIntent: any) {
  try {
    console.log('Processing successful payment:', {
      id: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status
    });

    const reportId = paymentIntent.metadata?.reportId;
    const userId = paymentIntent.metadata?.userId;

    if (!reportId || !userId) {
      console.error('Missing metadata in payment intent:', {
        reportId,
        userId,
        metadata: paymentIntent.metadata
      });
      return;
    }

    // Find existing payment record
    const existingPayments = await paymentService.findByTransactionId(paymentIntent.id);
    
    if (existingPayments.length === 0) {
      // Create new payment record if it doesn't exist
      const paymentData = {
        user: {
          connect: { id: parseInt(userId, 10) }
        },
        report: {
          connect: { id: parseInt(reportId, 10) }
        },
        amount: paymentIntent.amount / 100, // Convert from cents
        currency: paymentIntent.currency.toUpperCase(),
        paymentMethod: 'stripe',
        transactionId: paymentIntent.id,
        status: 'complete'
      };

      const newPayment = await paymentService.create(paymentData);
      console.log('Created new payment record:', newPayment.id);

      // Update report status to processing
      await vehicleReportService.updateStatus(parseInt(reportId, 10), 'processing');
      console.log('Updated report status to processing');

    } else {
      // Update existing payment status
      await paymentService.updateStatus(existingPayments[0].id, 'complete');
      console.log('Updated existing payment status to complete');
    }

  } catch (error) {
    console.error('Error handling successful payment:', error);
  }
}

/**
 * Handle failed payment
 */
async function handlePaymentFailed(paymentIntent: any) {
  try {
    console.log('Processing failed payment:', {
      id: paymentIntent.id,
      last_payment_error: paymentIntent.last_payment_error
    });

    // Find existing payment record
    const existingPayments = await paymentService.findByTransactionId(paymentIntent.id);
    
    if (existingPayments.length > 0) {
      await paymentService.updateStatus(existingPayments[0].id, 'failed');
      console.log('Updated payment status to failed');
    }

  } catch (error) {
    console.error('Error handling failed payment:', error);
  }
}

/**
 * Handle canceled payment
 */
async function handlePaymentCanceled(paymentIntent: any) {
  try {
    console.log('Processing canceled payment:', {
      id: paymentIntent.id,
      cancellation_reason: paymentIntent.cancellation_reason
    });

    // Find existing payment record
    const existingPayments = await paymentService.findByTransactionId(paymentIntent.id);
    
    if (existingPayments.length > 0) {
      await paymentService.updateStatus(existingPayments[0].id, 'cancelled');
      console.log('Updated payment status to cancelled');
    }

  } catch (error) {
    console.error('Error handling canceled payment:', error);
  }
}

/**
 * Handle charge dispute
 */
async function handleChargeDispute(dispute: any) {
  try {
    console.log('Processing charge dispute:', {
      id: dispute.id,
      charge: dispute.charge,
      reason: dispute.reason,
      status: dispute.status
    });

    // Find payment by charge ID
    const charge = await stripeService.getStripeServer().charges.retrieve(dispute.charge);
    const paymentIntentId = charge.payment_intent;

    if (paymentIntentId) {
      const existingPayments = await paymentService.findByTransactionId(paymentIntentId);
      
      if (existingPayments.length > 0) {
        // Mark payment as disputed (you might want to add this status to your schema)
        await paymentService.update(existingPayments[0].id, {
          status: 'refunded', // Using refunded as closest status
          refundReason: `Disputed: ${dispute.reason}`
        });
        console.log('Updated payment status due to dispute');
      }
    }

  } catch (error) {
    console.error('Error handling charge dispute:', error);
  }
}

/**
 * Handle payment intent requires action
 */
async function handlePaymentRequiresAction(paymentIntent: any) {
  try {
    console.log('Processing payment requires action:', {
      id: paymentIntent.id,
      status: paymentIntent.status,
      nextAction: paymentIntent.next_action?.type
    });

    const reportId = paymentIntent.metadata?.reportId;

    if (reportId) {
      // Update report status to indicate action required
      await vehicleReportService.updateStatus(parseInt(reportId, 10), 'pending');
      console.log('Updated report status to pending due to required action');
    }

  } catch (error) {
    console.error('Error handling payment requires action:', error);
  }
}

/**
 * Handle payment method attached
 */
async function handlePaymentMethodAttached(paymentMethod: any) {
  try {
    console.log('Processing payment method attached:', {
      id: paymentMethod.id,
      type: paymentMethod.type,
      customerId: paymentMethod.customer
    });

    // You can implement customer payment method tracking here
    // For now, we'll just log the event

  } catch (error) {
    console.error('Error handling payment method attached:', error);
  }
}

/**
 * Handle invoice payment succeeded
 */
async function handleInvoicePaymentSucceeded(invoice: any) {
  try {
    console.log('Processing invoice payment succeeded:', {
      id: invoice.id,
      amount: invoice.amount_paid,
      currency: invoice.currency,
      customerId: invoice.customer
    });

    // Handle subscription or recurring payment logic here
    // For now, we'll just log the event

  } catch (error) {
    console.error('Error handling invoice payment succeeded:', error);
  }
}

/**
 * Handle customer created
 */
async function handleCustomerCreated(customer: any) {
  try {
    console.log('Processing customer created:', {
      id: customer.id,
      email: customer.email,
      name: customer.name
    });

    // You can implement customer tracking logic here
    // For now, we'll just log the event

  } catch (error) {
    console.error('Error handling customer created:', error);
  }
}

/**
 * Send payment confirmation email after successful payment
 */
async function sendPaymentConfirmationEmail(session: any, reportId: string, userId: string) {
  try {
    // Get report details
    const report = await vehicleReportService.findById(parseInt(reportId, 10));
    if (!report) {
      console.error('Report not found for email confirmation:', reportId);
      return;
    }

    // Get customer email from session or report
    const customerEmail = session.customer_details?.email || report.user?.email;
    if (!customerEmail) {
      console.error('Customer email not found for payment confirmation');
      return;
    }

    // Prepare email data
    const emailData = {
      customerName: session.metadata?.customerName || `${report.user?.firstName || ''} ${report.user?.lastName || ''}`.trim() || 'Valued Customer',
      customerEmail: customerEmail,
      transactionId: session.payment_intent,
      amount: session.amount_total / 100, // Convert from cents
      currency: session.currency,
      vin: session.metadata?.vin || report.vin,
      reportType: session.metadata?.reportType || report.reportType?.name || 'Vehicle History Report',
      reportId: parseInt(reportId, 10),
      paymentDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      }),
      estimatedProcessingTime: getEstimatedProcessingTime(report.reportType?.code),
    };

    // Send confirmation email
    const emailSent = await emailService.sendPaymentConfirmation(emailData);

    if (emailSent) {
      console.log('Payment confirmation email sent successfully for payment:', session.payment_intent);
    } else {
      // Failed to send payment confirmation email - silently skip
    }

  } catch (error) {
    console.error('Error sending payment confirmation email:', error);
    // Don't throw error as this shouldn't block webhook processing
  }
}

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
