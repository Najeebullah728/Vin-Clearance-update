import { NextRequest, NextResponse } from 'next/server';
import { getStripeServer } from '@/lib/stripe/client';
import { vehicleReportService } from '@/lib/services';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';

/**
 * Schema for creating payment intent
 */
const createPaymentIntentSchema = z.object({
  reportId: z.union([z.number(), z.string().transform((val) => parseInt(val, 10))]),
  amount: z.number().positive(),
  currency: z.string().default('usd'),
  customerEmail: z.string().email(),
  customerName: z.string().min(1),
  metadata: z.record(z.string()).optional(),
});

/**
 * Create Payment Intent for Stripe Elements
 */
async function createPaymentIntentHandler(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportId, amount, currency, customerEmail, customerName, metadata } = body;

    // Validate report exists and get details
    const report = await vehicleReportService.getReportById(reportId);
    if (!report) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Report not found',
          details: [{ field: 'reportId', message: 'Invalid report ID' }]
        },
        { status: 404 }
      );
    }

    // Validate amount matches report price
    if (Math.abs(amount - report.price) > 0.01) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Amount mismatch',
          details: [{ field: 'amount', message: 'Amount does not match report price' }]
        },
        { status: 400 }
      );
    }

    const stripe = getStripeServer();

    // Create customer if not exists
    let customer;
    try {
      const existingCustomers = await stripe.customers.list({
        email: customerEmail,
        limit: 1,
      });

      if (existingCustomers.data.length > 0) {
        customer = existingCustomers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: customerEmail,
          name: customerName,
          metadata: {
            reportId: reportId.toString(),
            source: 'vin_clearance_app',
          },
        });
      }
    } catch (customerError) {
      console.error('Error creating/finding customer:', customerError);
      // Continue without customer if there's an issue
    }

    // Create Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      customer: customer?.id,
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        reportId: reportId.toString(),
        customerEmail,
        customerName,
        reportType: report.reportType?.name || 'Unknown',
        vin: report.vin,
        ...metadata,
      },
      description: `Vehicle History Report - ${report.vin}`,
      receipt_email: customerEmail,
      setup_future_usage: 'off_session', // Allow saving payment method for future use
    });

    console.log('Payment Intent created:', {
      id: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
    });

    return NextResponse.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: amount,
        currency: currency,
        customerId: customer?.id,
      },
    });

  } catch (error: any) {
    console.error('Payment Intent creation error:', error);

    // Handle Stripe-specific errors
    if (error.type === 'StripeCardError') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Card error',
          details: [{ field: 'card', message: error.message }]
        },
        { status: 400 }
      );
    }

    if (error.type === 'StripeInvalidRequestError') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid request',
          details: [{ field: 'request', message: error.message }]
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        error: 'Payment processing failed',
        details: [{ field: 'general', message: 'Unable to process payment. Please try again.' }]
      },
      { status: 500 }
    );
  }
}

export const POST = withValidation(
  async (request: NextRequest) => {
    return createPaymentIntentHandler(request);
  },
  createPaymentIntentSchema
);
