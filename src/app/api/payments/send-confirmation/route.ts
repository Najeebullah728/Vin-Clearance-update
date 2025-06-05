import { NextRequest, NextResponse } from 'next/server';
import { emailService } from '@/lib/services/emailService';
import { paymentService, vehicleReportService } from '@/lib/services';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';

/**
 * Schema for sending payment confirmation email
 */
const sendConfirmationSchema = z.object({
  paymentId: z.string().min(1, 'Payment ID is required'),
  transactionId: z.string().min(1, 'Transaction ID is required'),
});

/**
 * POST /api/payments/send-confirmation
 * Send payment confirmation email to customer
 */
export const POST = withValidation(
  async (request: NextRequest, { body }) => {
    try {
      console.log('Sending payment confirmation email:', {
        paymentId: body!.paymentId,
        transactionId: body!.transactionId,
      });

      // Find payment by transaction ID
      const payments = await paymentService.findByTransactionId(body!.transactionId);
      
      if (payments.length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'Payment not found',
            details: [{ field: 'payment', message: 'Payment record not found' }]
          },
          { status: 404 }
        );
      }

      const payment = payments[0];

      // Get report details
      const report = await vehicleReportService.findById(payment.reportId);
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

      // Get customer email from payment or report
      const customerEmail = payment.user?.email || report.user?.email;
      if (!customerEmail) {
        return NextResponse.json(
          {
            success: false,
            error: 'Customer email not found',
            details: [{ field: 'email', message: 'Unable to determine customer email address' }]
          },
          { status: 400 }
        );
      }

      // Prepare email data
      const emailData = {
        customerName: `${payment.user?.firstName || ''} ${payment.user?.lastName || ''}`.trim() || 'Valued Customer',
        customerEmail: customerEmail,
        transactionId: payment.transactionId,
        amount: payment.amount,
        currency: payment.currency,
        vin: report.vin,
        reportType: report.reportType?.name || 'Vehicle History Report',
        reportId: report.id,
        paymentDate: payment.createdAt.toLocaleDateString('en-US', {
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

      if (!emailSent) {
        // Failed to send payment confirmation email, but not blocking response
        return NextResponse.json({
          success: true,
          message: 'Payment confirmed, but email notification failed',
          emailSent: false,
        });
      }

      console.log('Payment confirmation email sent successfully');

      return NextResponse.json({
        success: true,
        message: 'Payment confirmation email sent successfully',
        emailSent: true,
      });

    } catch (error: any) {
      console.error('Error sending payment confirmation email:', error);

      return NextResponse.json(
        {
          success: false,
          error: 'Failed to send confirmation email',
          details: [{ 
            field: 'email', 
            message: process.env.NODE_ENV === 'development' ? error.message : 'Email service error'
          }]
        },
        { status: 500 }
      );
    }
  },
  sendConfirmationSchema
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
