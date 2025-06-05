import { NextRequest, NextResponse } from 'next/server';
import { authorizeNetService } from '@/lib/services/authorizeNetService';
import { vehicleReportService, paymentService } from '@/lib/services';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';
import { secureLog, secureError, createSafePaymentLog, createSafeTransactionLog } from '@/lib/utils/secureLogging';

/**
 * Schema for creating Authorize.Net payment
 */
const createAuthorizeNetPaymentSchema = z.object({
  reportId: z.union([z.number(), z.string().transform((val) => parseInt(val, 10))]),
  amount: z.number().positive(),
  currency: z.string().default('USD'),
  cardNumber: z.string().min(13).max(19),
  expirationMonth: z.string().length(2),
  expirationYear: z.string().min(2).max(4),
  cardCode: z.string().min(3).max(4),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().default('US'),
  userId: z.union([z.number(), z.string().transform((val) => parseInt(val, 10))]),
});

/**
 * POST /api/authorizenet/create-payment
 * Process a payment with Authorize.Net
 */
export const POST = withValidation(
  async (request: NextRequest, { body }) => {
    try {
      // SECURITY: Use secure logging that masks sensitive data
      secureLog('Creating Authorize.Net payment:', createSafePaymentLog(body!));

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

      // Check for test cards in production
      const isProduction = process.env.AUTHORIZENET_ENVIRONMENT === 'production';
      if (isProduction && authorizeNetService.isTestCard(body!.cardNumber)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Test card not allowed in production',
            details: [{
              field: 'cardNumber',
              message: 'Test credit card numbers are not allowed in production environment. Please use a real credit card.'
            }]
          },
          { status: 400 }
        );
      }

      // Validate credit card number
      if (!authorizeNetService.validateCreditCard(body!.cardNumber)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid credit card number',
            details: [{ field: 'cardNumber', message: 'Credit card number is invalid' }]
          },
          { status: 400 }
        );
      }

      // Format expiration date
      const expirationDate = authorizeNetService.formatExpirationDate(
        body!.expirationMonth,
        body!.expirationYear
      );

      // Prepare payment data
      const paymentData = {
        amount: body!.amount,
        currency: body!.currency,
        cardNumber: body!.cardNumber,
        expirationDate,
        cardCode: body!.cardCode,
        firstName: body!.firstName,
        lastName: body!.lastName,
        email: body!.email,
        phone: body!.phone,
        address: body!.address,
        city: body!.city,
        state: body!.state,
        zip: body!.zip,
        country: body!.country,
        reportId: body!.reportId.toString(),
        userId: body!.userId.toString(),
        description: `Vehicle History Report - VIN: ${report.vin}`,
        invoiceNumber: `VIN-${body!.reportId}-${Date.now()}`,
      };

      // Process payment with Authorize.Net
      const paymentResult = await authorizeNetService.processPayment(paymentData);

      if (!paymentResult.success) {
        secureError('Authorize.Net payment failed:', {
          error: paymentResult.error,
          userFriendlyError: paymentResult.userFriendlyError,
          errorType: paymentResult.errorType,
          retryable: paymentResult.retryable,
          reportId: body!.reportId,
          amount: body!.amount,
          currency: body!.currency,
        });

        return NextResponse.json(
          {
            success: false,
            error: paymentResult.userFriendlyError || paymentResult.error || 'Payment processing failed',
            errorType: paymentResult.errorType || 'unknown_error',
            retryable: paymentResult.retryable !== false,
            details: [{
              field: 'payment',
              message: paymentResult.userFriendlyError || paymentResult.error || 'Payment was declined',
              errorType: paymentResult.errorType
            }]
          },
          { status: 400 }
        );
      }

      // Create payment record in database
      const paymentRecord = {
        user: {
          connect: { id: body!.userId }
        },
        report: {
          connect: { id: body!.reportId }
        },
        amount: body!.amount,
        currency: body!.currency,
        paymentMethod: 'authorizenet',
        transactionId: paymentResult.transactionId,
        status: 'complete'
      };

      const newPayment = await paymentService.create(paymentRecord);

      // Update report status to processing
      await vehicleReportService.updateStatus(body!.reportId, 'processing');

      secureLog('Authorize.Net payment successful:', createSafeTransactionLog({
        paymentId: newPayment.id,
        transactionId: paymentResult.transactionId,
        authCode: paymentResult.authCode,
        amount: body!.amount,
        currency: body!.currency,
        success: true,
      }));

      return NextResponse.json(
        {
          success: true,
          data: {
            paymentId: newPayment.id,
            transactionId: paymentResult.transactionId,
            authCode: paymentResult.authCode,
            responseCode: paymentResult.responseCode,
            description: paymentResult.description,
            reportId: body!.reportId,
            status: 'complete'
          }
        },
        { status: 200 }
      );

    } catch (error) {
      secureError('Authorize.Net payment processing error:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        reportId: body?.reportId,
        amount: body?.amount,
        currency: body?.currency,
      });
      
      return NextResponse.json(
        {
          success: false,
          error: 'Internal server error',
          details: [{ field: 'server', message: 'An unexpected error occurred' }]
        },
        { status: 500 }
      );
    }
  },
  { body: createAuthorizeNetPaymentSchema }
);
