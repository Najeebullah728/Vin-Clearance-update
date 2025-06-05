import { NextRequest, NextResponse } from 'next/server';
import { authorizeNetService } from '@/lib/services/authorizeNetService';
import { vehicleReportService, paymentService } from '@/lib/services';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';
import { secureLog, secureError, createSafePaymentLog, createSafeTransactionLog } from '@/lib/utils/secureLogging';

/**
 * Schema for Accept.js tokenized payment requests
 */
const createAcceptPaymentSchema = z.object({
  reportId: z.number().int().positive(),
  amount: z.number().positive(),
  currency: z.string().min(3).max(3),
  
  // Accept.js tokenized data
  opaqueDataDescriptor: z.string().min(1),
  opaqueDataValue: z.string().min(1),
  
  // Customer information
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  email: z.string().email(),
  phone: z.string().optional(),
  
  // Billing address
  address: z.string().min(1).max(100),
  city: z.string().min(1).max(50),
  state: z.string().min(2).max(2),
  zip: z.string().min(5).max(10),
  country: z.string().min(2).max(2).default('US'),
  
  userId: z.number().int().positive()
});

/**
 * POST /api/authorizenet/create-payment-accept
 * Process a payment with Authorize.Net using Accept.js tokenized data
 */
export const POST = withValidation(
  async (request: NextRequest, { body }) => {
    try {
      // SECURITY: Use secure logging that masks sensitive data
      secureLog('Creating Authorize.Net Accept.js payment:', createSafePaymentLog(body!));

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

      // Validate amount matches report price
      if (Math.abs(body!.amount - report.reportType.price) > 0.01) {
        secureError('Amount mismatch in payment request:', {
          requestedAmount: body!.amount,
          reportPrice: report.reportType.price,
          reportId: body!.reportId
        });
        
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid payment amount',
            details: [{ field: 'amount', message: 'Amount does not match report price' }]
          },
          { status: 400 }
        );
      }

      // Process payment with Accept.js tokenized data
      const paymentResult = await authorizeNetService.processAcceptJsPayment({
        reportId: body!.reportId,
        amount: body!.amount,
        currency: body!.currency,
        
        // Accept.js tokenized data
        opaqueDataDescriptor: body!.opaqueDataDescriptor,
        opaqueDataValue: body!.opaqueDataValue,
        
        // Customer information
        firstName: body!.firstName,
        lastName: body!.lastName,
        email: body!.email,
        phone: body!.phone,
        
        // Billing address
        address: body!.address,
        city: body!.city,
        state: body!.state,
        zip: body!.zip,
        country: body!.country,
        
        userId: body!.userId
      });

      if (!paymentResult.success) {
        secureError('Authorize.Net Accept.js payment failed:', {
          error: paymentResult.error,
          errorType: paymentResult.errorType,
          reportId: body!.reportId,
          amount: body!.amount,
          currency: body!.currency,
        });

        return NextResponse.json(
          {
            success: false,
            error: paymentResult.userFriendlyError || paymentResult.error || 'Payment processing failed',
            details: paymentResult.details || [{ field: 'payment', message: 'Payment could not be processed' }],
            retryable: paymentResult.retryable || false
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

      secureLog('Authorize.Net Accept.js payment successful:', createSafeTransactionLog({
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
      secureError('Authorize.Net Accept.js payment processing error:', {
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
  { body: createAcceptPaymentSchema }
);
