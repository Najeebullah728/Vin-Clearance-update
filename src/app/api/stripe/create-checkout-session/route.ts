import { NextRequest, NextResponse } from 'next/server';
import { getStripeServer, STRIPE_CONFIG } from '@/lib/stripe/client';
import { vehicleReportService } from '@/lib/services';
import { withValidation } from '@/lib/middleware/validation';
import { stripeCheckoutSessionSchema } from '@/lib/schemas/payments';

/**
 * POST /api/stripe/create-checkout-session
 * Create a Stripe Checkout Session for hosted payment processing
 */
export const POST = withValidation(
  async (request: NextRequest, { body }) => {
    try {
      console.log('Creating Stripe Checkout Session:', {
        reportId: body!.reportId,
        amount: body!.amount,
        currency: body!.currency,
        customerEmail: body!.customerEmail,
      });

      // Check if Stripe is properly configured
      const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
      const isDevelopment = process.env.NODE_ENV === 'development';
      console.log('Checking Stripe configuration, key starts with:', stripeSecretKey?.substring(0, 10));

      if (!stripeSecretKey || stripeSecretKey.includes('****************')) {
        console.log('Stripe not configured properly');

        // In development mode, return a mock success response
        if (isDevelopment) {
          console.log('Development mode: returning mock Stripe checkout URL');
          return NextResponse.json({
            success: true,
            data: {
              sessionId: 'cs_test_mock_session_id',
              url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/thank-you?session_id=cs_test_mock_session_id&payment_method=stripe`,
              amount: body!.amount,
              currency: body!.currency,
            }
          });
        }

        // In production, return proper error
        return NextResponse.json(
          {
            success: false,
            error: 'Stripe is not configured. Please add your STRIPE_SECRET_KEY to environment variables.',
            details: [{ field: 'stripe', message: 'Stripe API key not configured' }]
          },
          { status: 500 }
        );
      }

      const stripe = getStripeServer();

      // Validate that the report exists and get its details
      const report = await vehicleReportService.findById(body!.reportId);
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

      // Convert amount to cents for Stripe
      const amountInCents = Math.round(body!.amount * 100);

      // Get the base URL for redirect URLs
      const baseUrl = process.env.NEXTAUTH_URL ||
                     (request.headers.get('host') ?
                      `${request.headers.get('x-forwarded-proto') || 'http'}://${request.headers.get('host')}` :
                      'http://localhost:3000');

      // Create Checkout Session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: body!.currency.toLowerCase(),
              product_data: {
                name: `${report.reportType?.name || 'Vehicle History Report'}`,
                description: `Vehicle History Report for VIN: ${report.vin}`,
                images: [`${baseUrl}/images/report-preview.png`], // Optional: Add report preview image
              },
              unit_amount: amountInCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        customer_email: body!.customerEmail,
        metadata: {
          reportId: body!.reportId.toString(),
          userId: report.userId?.toString() || '1',
          customerEmail: body!.customerEmail,
          customerName: body!.customerName,
          vin: report.vin,
          reportType: report.reportType?.name || 'Vehicle Report',
          ...body!.metadata,
        },
        success_url: `https://vinclearance.com/thank-you?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/payment/cancelled?reportId=${body!.reportId}`,
        // Note: Stripe doesn't have a direct failed_url, but we handle failures via webhooks
        expires_at: Math.floor(Date.now() / 1000) + STRIPE_CONFIG.checkout.sessionExpiry,
        billing_address_collection: STRIPE_CONFIG.checkout.billingAddressCollection,
        shipping_address_collection: STRIPE_CONFIG.checkout.shippingAddressCollection ? {
          allowed_countries: STRIPE_CONFIG.checkout.allowedCountries,
        } : undefined,
        phone_number_collection: {
          enabled: STRIPE_CONFIG.checkout.phoneNumberCollection,
        },
        custom_text: {
          submit: {
            message: 'Your vehicle history report will be generated immediately after payment.',
          },
        },
      });

      console.log('Checkout Session created successfully:', {
        id: session.id,
        amount: amountInCents,
        currency: body!.currency,
        url: session.url,
      });

      return NextResponse.json({
        success: true,
        data: {
          sessionId: session.id,
          url: session.url,
          amount: body!.amount,
          currency: body!.currency,
        }
      });

    } catch (error: any) {
      console.error('Error creating Checkout Session:', error);

      // Handle Stripe-specific errors
      if (error.type === 'StripeInvalidRequestError') {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid checkout request',
            details: [{ field: 'checkout', message: error.message }]
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create checkout session',
          details: [{ field: 'checkout', message: 'An unexpected error occurred' }]
        },
        { status: 500 }
      );
    }
  },
  {
    body: stripeCheckoutSessionSchema
  }
);
