import { NextRequest, NextResponse } from 'next/server';
import { paymentService, vehicleReportService, vinTrxService } from '@/lib/services';
import crypto from 'crypto';

/**
 * Verify Authorize.Net webhook signature
 */
function verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
  if (!secret) {
    console.warn('Authorize.Net webhook secret not configured');
    return true; // Allow webhook if secret not configured (for development)
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha512', secret)
      .update(payload)
      .digest('hex')
      .toUpperCase();

    return signature.toUpperCase() === expectedSignature;
  } catch (error) {
    console.error('Error verifying webhook signature:', error);
    return false;
  }
}

/**
 * POST /api/authorizenet/webhook
 * Handle Authorize.Net webhook notifications
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('x-anet-signature') || '';
    const webhookSecret = process.env.AUTHORIZENET_WEBHOOK_SECRET || '';

    console.log('Authorize.Net webhook received:', {
      hasSignature: !!signature,
      hasSecret: !!webhookSecret,
      bodyLength: body.length
    });

    // Verify webhook signature
    if (!verifyWebhookSignature(body, signature, webhookSecret)) {
      console.error('Invalid webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse webhook payload
    let webhookData;
    try {
      webhookData = JSON.parse(body);
    } catch (error) {
      console.error('Invalid JSON in webhook payload:', error);
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    console.log('Webhook data:', {
      eventType: webhookData.eventType,
      notificationId: webhookData.notificationId,
      payload: webhookData.payload
    });

    // Handle different event types
    switch (webhookData.eventType) {
      case 'net.authorize.payment.authcapture.created':
        await handlePaymentSuccess(webhookData.payload);
        break;
      
      case 'net.authorize.payment.capture.created':
        await handlePaymentCapture(webhookData.payload);
        break;
      
      case 'net.authorize.payment.fraud.approved':
        await handleFraudApproved(webhookData.payload);
        break;
      
      case 'net.authorize.payment.fraud.declined':
        await handleFraudDeclined(webhookData.payload);
        break;
      
      case 'net.authorize.payment.void.created':
        await handlePaymentVoid(webhookData.payload);
        break;
      
      case 'net.authorize.payment.refund.created':
        await handlePaymentRefund(webhookData.payload);
        break;
      
      default:
        console.log('Unhandled webhook event type:', webhookData.eventType);
    }

    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

/**
 * Handle successful payment
 */
async function handlePaymentSuccess(payload: any) {
  try {
    const transactionId = payload.id;
    const invoiceNumber = payload.order?.invoiceNumber;

    console.log('Processing payment success webhook:', {
      transactionId,
      invoiceNumber,
      amount: payload.authAmount
    });

    // Find payment by transaction ID
    const payments = await paymentService.findByTransactionId(transactionId);

    if (payments.length === 0) {
      console.warn('No payment found for transaction ID:', transactionId);
      return;
    }

    const payment = payments[0];

    // Update payment status to complete if not already
    if (payment.status !== 'complete') {
      await paymentService.updateStatus(payment.id, 'complete');
      console.log('Updated payment status to complete:', payment.id);

      // Update report status to processing
      await vehicleReportService.updateStatus(payment.reportId, 'processing');
      console.log('Updated report status to processing:', payment.reportId);
    }

    // Create or update vin_trx record (similar to Stripe webhook)
    await createVinTrxRecord(payload, payment);

  } catch (error) {
    console.error('Error handling payment success webhook:', error);
  }
}

/**
 * Handle payment capture
 */
async function handlePaymentCapture(payload: any) {
  // Similar to payment success
  await handlePaymentSuccess(payload);
}

/**
 * Handle fraud approved
 */
async function handleFraudApproved(payload: any) {
  try {
    const transactionId = payload.id;
    console.log('Payment approved after fraud review:', transactionId);

    // Process as successful payment
    await handlePaymentSuccess(payload);

  } catch (error) {
    console.error('Error handling fraud approved webhook:', error);
  }
}

/**
 * Handle fraud declined
 */
async function handleFraudDeclined(payload: any) {
  try {
    const transactionId = payload.id;
    console.log('Payment declined due to fraud:', transactionId);

    // Find and update payment status
    const payments = await paymentService.findByTransactionId(transactionId);

    if (payments.length > 0) {
      await paymentService.updateStatus(payments[0].id, 'failed');
      console.log('Updated payment status to failed due to fraud:', payments[0].id);
    }

    // Update vin_trx record if it exists
    const existingVinTrx = await vinTrxService.findBySessionId(transactionId);
    if (existingVinTrx) {
      await vinTrxService.update(existingVinTrx.id, {
        status: 'failed',
        payment_status: 'failed',
        report_status: 'failed'
      });
      console.log('Updated VinTrx record status to failed due to fraud:', existingVinTrx.id);
    }

  } catch (error) {
    console.error('Error handling fraud declined webhook:', error);
  }
}

/**
 * Handle payment void
 */
async function handlePaymentVoid(payload: any) {
  try {
    const transactionId = payload.id;
    console.log('Payment voided:', transactionId);

    // Find and update payment status
    const payments = await paymentService.findByTransactionId(transactionId);

    if (payments.length > 0) {
      await paymentService.updateStatus(payments[0].id, 'failed');
      console.log('Updated payment status to failed (voided):', payments[0].id);
    }

    // Update vin_trx record if it exists
    const existingVinTrx = await vinTrxService.findBySessionId(transactionId);
    if (existingVinTrx) {
      await vinTrxService.update(existingVinTrx.id, {
        status: 'failed',
        payment_status: 'failed',
        report_status: 'failed'
      });
      console.log('Updated VinTrx record status to failed (voided):', existingVinTrx.id);
    }

  } catch (error) {
    console.error('Error handling payment void webhook:', error);
  }
}

/**
 * Handle payment refund
 */
async function handlePaymentRefund(payload: any) {
  try {
    const transactionId = payload.id;
    const refundAmount = payload.authAmount;

    console.log('Payment refunded:', {
      transactionId,
      refundAmount
    });

    // Find and update payment status
    const payments = await paymentService.findByTransactionId(transactionId);

    if (payments.length > 0) {
      await paymentService.updateStatus(payments[0].id, 'refunded');
      console.log('Updated payment status to refunded:', payments[0].id);
    }

    // Update vin_trx record if it exists
    const existingVinTrx = await vinTrxService.findBySessionId(transactionId);
    if (existingVinTrx) {
      await vinTrxService.update(existingVinTrx.id, {
        status: 'refunded',
        payment_status: 'refunded'
      });
      console.log('Updated VinTrx record status to refunded:', existingVinTrx.id);
    }

  } catch (error) {
    console.error('Error handling payment refund webhook:', error);
  }
}

/**
 * Create or update vin_trx record for Authorize.Net payment
 */
async function createVinTrxRecord(payload: any, payment: any) {
  try {
    const transactionId = payload.id;

    // Check for idempotency - prevent duplicate records
    const existingVinTrx = await vinTrxService.findBySessionId(transactionId);
    if (existingVinTrx) {
      console.log('VinTrx record already exists for transaction:', transactionId);

      // Update existing record to mark as verified
      await vinTrxService.update(existingVinTrx.id, {
        payment_verified: true,
        payment_status: 'complete',
        status: 'complete'
      });
      console.log('Updated existing VinTrx record as verified');
      return;
    }

    // Get report details to enhance VinTrx data
    const report = await vehicleReportService.findById(payment.reportId);
    if (!report) {
      console.warn('Report not found for payment:', payment.reportId);
      return;
    }

    // Extract customer information from payload
    const customerName = `${payload.billTo?.firstName || ''} ${payload.billTo?.lastName || ''}`.trim();
    const customerEmail = payload.billTo?.email || payload.customer?.email;
    const customerPhone = payload.billTo?.phoneNumber || payload.customer?.phoneNumber;

    // Create comprehensive VinTrx record with all Authorize.Net data
    const vinTrxData = {
      session_id: transactionId, // Use transaction ID as session ID
      payment_intent_id: payload.refTransId || transactionId, // Reference transaction ID
      payment_method: 'authorizenet',
      name: customerName || `${report.user?.firstName || ''} ${report.user?.lastName || ''}`.trim(),
      email: customerEmail || report.user?.email,
      user_id: payment.userId,
      phone: customerPhone || report.user?.phone,
      vin: report.vin,
      country: payload.billTo?.country || report.user?.country,
      pack: report.reportType?.name,
      quantity: 1,
      amount: parseFloat(payload.authAmount) || payment.amount,
      currency: 'USD', // Authorize.Net typically uses USD
      payer: 'authorizenet',
      date: new Date(),
      status: 'complete',
      report_status: 'processing',
      payment_status: 'complete',
      payment_verified: true
    };

    // Create the VinTrx record
    const newVinTrx = await vinTrxService.create(vinTrxData);
    console.log('Created VinTrx record for Authorize.Net payment:', {
      vinTrxId: newVinTrx.id,
      transactionId,
      amount: vinTrxData.amount,
      vin: vinTrxData.vin
    });

  } catch (error) {
    console.error('Error creating VinTrx record for Authorize.Net payment:', error);
  }
}
