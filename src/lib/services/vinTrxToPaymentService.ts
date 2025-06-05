import { vinTrxService, paymentService, vehicleReportService, userService } from './index';
import prisma from '../prisma';

/**
 * Service for converting VIN transaction data to payment records
 */
export class VinTrxToPaymentService {

  /**
   * Convert a single VIN transaction to a payment record
   */
  async convertVinTrxToPayment(vinTrxId: number): Promise<{ success: boolean; message: string; paymentId?: number }> {
    try {
      console.log('Converting VIN transaction to payment:', vinTrxId);

      // Get the VIN transaction
      const vinTrx = await vinTrxService.findById(vinTrxId);
      if (!vinTrx) {
        return {
          success: false,
          message: 'VIN transaction not found'
        };
      }

      // Check if payment already exists for this transaction
      const existingPayment = await paymentService.findByTransactionId(
        vinTrx.payment_intent_id || vinTrx.session_id || `VIN-${vinTrxId}`
      );

      if (existingPayment.length > 0) {
        return {
          success: false,
          message: 'Payment record already exists for this transaction'
        };
      }

      // Find or create user
      let userId = vinTrx.user_id;
      if (!userId && vinTrx.email) {
        // Try to find existing user by email
        const existingUser = await userService.findByEmail(vinTrx.email);
        if (existingUser) {
          userId = existingUser.id;
        } else {
          // Create new user
          const newUser = await userService.create({
            email: vinTrx.email,
            password: 'temp_password_' + Date.now(), // Temporary password
            firstName: vinTrx.name?.split(' ')[0] || 'Customer',
            lastName: vinTrx.name?.split(' ').slice(1).join(' ') || '',
            phone: vinTrx.phone || undefined,
            country: vinTrx.country || undefined,
          });
          userId = newUser.id;
        }
      }

      if (!userId) {
        return {
          success: false,
          message: 'Unable to determine or create user for this transaction'
        };
      }

      // Find or create vehicle report
      let reportId: number;
      
      if (vinTrx.vin) {
        // Try to find existing report for this VIN and user
        const existingReport = await vehicleReportService.findByVinAndUserId(vinTrx.vin, userId);
        
        if (existingReport) {
          reportId = existingReport.id;
        } else {
          // Create new vehicle report
          const reportTypeId = await this.getReportTypeIdFromPack(vinTrx.pack);
          
          const newReport = await vehicleReportService.create({
            vin: vinTrx.vin,
            reportType: {
              connect: { id: reportTypeId }
            },
            user: {
              connect: { id: userId }
            },
            status: this.mapVinTrxStatusToReportStatus(vinTrx.report_status)
          });
          reportId = newReport.id;
        }
      } else {
        return {
          success: false,
          message: 'VIN is required to create vehicle report'
        };
      }

      // Create payment record
      const paymentData = {
        user: {
          connect: { id: userId }
        },
        report: {
          connect: { id: reportId }
        },
        amount: vinTrx.amount ? parseFloat(vinTrx.amount.toString()) : 0,
        currency: vinTrx.currency || 'USD',
        paymentMethod: vinTrx.payer || 'stripe',
        transactionId: vinTrx.payment_intent_id || vinTrx.session_id || `VIN-${vinTrxId}`,
        status: this.mapVinTrxStatusToPaymentStatus(vinTrx.payment_status || vinTrx.status),
      };

      const newPayment = await paymentService.create(paymentData);

      // Update VIN transaction with user_id if it was created
      if (vinTrx.user_id !== userId) {
        await vinTrxService.update(vinTrxId, { user_id: userId });
      }

      console.log('Successfully converted VIN transaction to payment:', {
        vinTrxId,
        paymentId: newPayment.id,
        userId,
        reportId
      });

      return {
        success: true,
        message: 'VIN transaction successfully converted to payment record',
        paymentId: newPayment.id
      };

    } catch (error) {
      console.error('Error converting VIN transaction to payment:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to convert VIN transaction to payment'
      };
    }
  }

  /**
   * Convert all VIN transactions that don't have corresponding payment records
   */
  async convertAllVinTrxToPayments(): Promise<{
    processed: number;
    converted: number;
    skipped: number;
    errors: string[];
  }> {
    try {
      console.log('Starting bulk conversion of VIN transactions to payments');

      // Get all VIN transactions
      const vinTrxResult = await vinTrxService.findAll({ limit: 10000 }); // Get a large number to include all
      const allVinTrx = vinTrxResult.data;
      
      const results = {
        processed: allVinTrx.length,
        converted: 0,
        skipped: 0,
        errors: [] as string[]
      };

      for (const vinTrx of allVinTrx) {
        try {
          const result = await this.convertVinTrxToPayment(vinTrx.id);
          
          if (result.success) {
            results.converted++;
          } else {
            if (result.message.includes('already exists')) {
              results.skipped++;
            } else {
              results.errors.push(`VIN Trx ${vinTrx.id}: ${result.message}`);
            }
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          results.errors.push(`VIN Trx ${vinTrx.id}: ${errorMessage}`);
        }
      }

      console.log('Bulk conversion completed:', results);
      return results;

    } catch (error) {
      console.error('Error in bulk conversion:', error);
      return {
        processed: 0,
        converted: 0,
        skipped: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  /**
   * Get report type ID from pack name
   */
  private async getReportTypeIdFromPack(pack?: string): Promise<number> {
    try {
      if (!pack) {
        // Return default report type
        const defaultReportType = await prisma.reportType.findFirst({
          where: { isActive: true },
          orderBy: { id: 'asc' }
        });
        return defaultReportType?.id || 1;
      }

      // Try to find matching report type by name or code
      const reportType = await prisma.reportType.findFirst({
        where: {
          OR: [
            { name: { contains: pack, mode: 'insensitive' } },
            { code: { contains: pack.toLowerCase(), mode: 'insensitive' } }
          ],
          isActive: true
        }
      });

      if (reportType) {
        return reportType.id;
      }

      // Return default if no match found
      const defaultReportType = await prisma.reportType.findFirst({
        where: { isActive: true },
        orderBy: { id: 'asc' }
      });
      return defaultReportType?.id || 1;

    } catch (error) {
      console.error('Error getting report type ID:', error);
      return 1; // Fallback to ID 1
    }
  }

  /**
   * Map VIN transaction status to payment status
   */
  private mapVinTrxStatusToPaymentStatus(status?: string): string {
    if (!status) return 'pending';

    const statusMap: { [key: string]: string } = {
      'Complete': 'completed',
      'complete': 'completed',
      'Completed': 'completed',
      'completed': 'completed',
      'Pending': 'pending',
      'pending': 'pending',
      'Processing': 'pending',
      'processing': 'pending',
      'Failed': 'failed',
      'failed': 'failed',
      'Cancelled': 'failed',
      'cancelled': 'failed'
    };

    return statusMap[status] || 'pending';
  }

  /**
   * Map VIN transaction report status to vehicle report status
   */
  private mapVinTrxStatusToReportStatus(reportStatus?: string): string {
    if (!reportStatus) return 'pending';

    const statusMap: { [key: string]: string } = {
      'Delivered': 'delivered',
      'delivered': 'delivered',
      'Complete': 'completed',
      'complete': 'completed',
      'Completed': 'completed',
      'completed': 'completed',
      'Processing': 'processing',
      'processing': 'processing',
      'Pending': 'pending',
      'pending': 'pending',
      'Failed': 'failed',
      'failed': 'failed'
    };

    return statusMap[reportStatus] || 'pending';
  }

  /**
   * Get conversion statistics
   */
  async getConversionStats(): Promise<{
    totalVinTrx: number;
    totalPayments: number;
    unconvertedVinTrx: number;
    conversionRate: number;
  }> {
    try {
      const [vinTrxResult, totalPayments] = await Promise.all([
        vinTrxService.findAll({ limit: 10000 }),
        paymentService.findAll()
      ]);
      const totalVinTrx = vinTrxResult.data;

      // Count VIN transactions that have corresponding payments
      let convertedCount = 0;
      for (const vinTrx of totalVinTrx) {
        const transactionId = vinTrx.payment_intent_id || vinTrx.session_id || `VIN-${vinTrx.id}`;
        const existingPayments = await paymentService.findByTransactionId(transactionId);
        if (existingPayments.length > 0) {
          convertedCount++;
        }
      }

      const unconvertedVinTrx = totalVinTrx.length - convertedCount;
      const conversionRate = totalVinTrx.length > 0 ? (convertedCount / totalVinTrx.length) * 100 : 0;

      return {
        totalVinTrx: totalVinTrx.length,
        totalPayments: totalPayments.length,
        unconvertedVinTrx,
        conversionRate: Math.round(conversionRate * 100) / 100
      };

    } catch (error) {
      console.error('Error getting conversion stats:', error);
      return {
        totalVinTrx: 0,
        totalPayments: 0,
        unconvertedVinTrx: 0,
        conversionRate: 0
      };
    }
  }
}

export const vinTrxToPaymentService = new VinTrxToPaymentService();
export default vinTrxToPaymentService;
