import { vehicleReportService, vinTrxService } from './index';
import { EmailService } from './emailService';

/**
 * Service for handling report delivery automation
 */
export class ReportDeliveryService {
  private emailService: EmailService;

  constructor() {
    this.emailService = new EmailService();
  }

  /**
   * Mark a report as delivered and send confirmation email
   */
  async markReportAsDelivered(reportId: number): Promise<{ success: boolean; message: string }> {
    try {
      console.log('Starting delivery process for report ID:', reportId);

      // Get the report with user and report type information
      const report = await vehicleReportService.getDetailedReport(reportId);

      if (!report) {
        return {
          success: false,
          message: 'Report not found'
        };
      }

      // Check if report is completed
      if (report.status !== 'completed') {
        return {
          success: false,
          message: 'Report must be completed before delivery'
        };
      }

      // Check if already delivered
      if (report.status === 'delivered') {
        return {
          success: false,
          message: 'Report already delivered'
        };
      }

      // Update report status to delivered
      await vehicleReportService.updateStatus(reportId, 'delivered');
      console.log('Updated report status to delivered');

      // Update VinTrx record status to delivered
      try {
        const vinTrxRecords = await vinTrxService.findByVin(report.vin);
        if (vinTrxRecords.length > 0) {
          // Find the most recent record for this VIN
          const latestRecord = vinTrxRecords.sort((a, b) => 
            new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
          )[0];
          
          await vinTrxService.update(latestRecord.id, {
            report_status: 'Delivered'
          });
          console.log('Updated VinTrx record status to Delivered');
        }
      } catch (error) {
        console.warn('Failed to update VinTrx record, but continuing with delivery:', error);
      }

      // Send delivery confirmation email
      const emailSent = await this.sendDeliveryConfirmationEmail(report);

      return {
        success: true,
        message: emailSent 
          ? 'Report marked as delivered and confirmation email sent'
          : 'Report marked as delivered (email notification failed)'
      };

    } catch (error) {
      console.error('Error marking report as delivered:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to mark report as delivered'
      };
    }
  }

  /**
   * Send delivery confirmation email for a report
   */
  private async sendDeliveryConfirmationEmail(report: any): Promise<boolean> {
    try {
      // Get transaction details from VinTrx
      const vinTrxRecords = await vinTrxService.findByVin(report.vin);
      let transactionData = null;
      
      if (vinTrxRecords.length > 0) {
        const latestRecord = vinTrxRecords.sort((a, b) => 
          new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        )[0];
        transactionData = latestRecord;
      }

      const emailData = {
        customerName: transactionData?.name || 
                     `${report.user?.firstName || ''} ${report.user?.lastName || ''}`.trim() || 
                     'Valued Customer',
        customerEmail: transactionData?.email || report.user?.email || '',
        transactionId: transactionData?.payment_intent_id || 
                      transactionData?.session_id || 
                      `TXN-${report.id}-${Date.now()}`,
        amount: transactionData?.amount ? parseFloat(transactionData.amount.toString()) : 
                report.reportType?.price || 29.99,
        currency: transactionData?.currency || 'USD',
        vin: report.vin,
        reportType: report.reportType?.name || 'Vehicle Report',
        reportId: report.id,
        paymentDate: transactionData?.date?.toISOString() || 
                    transactionData?.created_at?.toISOString() || 
                    report.createdAt.toISOString(),
        deliveryDate: new Date().toISOString(),
        downloadUrl: process.env.NEXTAUTH_URL ? 
                    `${process.env.NEXTAUTH_URL}/api/reports/${report.id}/download` : 
                    undefined,
      };

      if (!emailData.customerEmail) {
        // No customer email found, silently skip
        return false;
      }

      const emailSent = await this.emailService.sendReportDeliveryConfirmation(emailData);
      
      if (emailSent) {
        console.log('Delivery confirmation email sent successfully');
        return true;
      } else {
        // Failed to send delivery confirmation email - silently skip
        return false;
      }
    } catch (error) {
      console.error('Error sending delivery confirmation email:', error);
      return false;
    }
  }

  /**
   * Automatically mark all completed reports as delivered
   * This can be called by a cron job or scheduled task
   */
  async autoDeliverCompletedReports(): Promise<{ processed: number; delivered: number; errors: string[] }> {
    try {
      console.log('Starting auto-delivery process for completed reports');

      // Find all completed reports
      const completedReports = await vehicleReportService.findByStatus('completed');
      
      const results = {
        processed: completedReports.length,
        delivered: 0,
        errors: [] as string[]
      };

      for (const report of completedReports) {
        try {
          const result = await this.markReportAsDelivered(report.id);
          if (result.success) {
            results.delivered++;
            console.log(`Successfully delivered report ${report.id}`);
          } else {
            results.errors.push(`Report ${report.id}: ${result.message}`);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          results.errors.push(`Report ${report.id}: ${errorMessage}`);
          console.error(`Failed to deliver report ${report.id}:`, error);
        }
      }

      console.log('Auto-delivery process completed:', results);
      return results;

    } catch (error) {
      console.error('Error in auto-delivery process:', error);
      return {
        processed: 0,
        delivered: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  /**
   * Get delivery statistics
   */
  async getDeliveryStats(): Promise<{
    totalReports: number;
    pendingReports: number;
    processingReports: number;
    completedReports: number;
    deliveredReports: number;
    failedReports: number;
  }> {
    try {
      const [pending, processing, completed, delivered, failed] = await Promise.all([
        vehicleReportService.findByStatus('pending'),
        vehicleReportService.findByStatus('processing'),
        vehicleReportService.findByStatus('completed'),
        vehicleReportService.findByStatus('delivered'),
        vehicleReportService.findByStatus('failed')
      ]);

      return {
        totalReports: pending.length + processing.length + completed.length + delivered.length + failed.length,
        pendingReports: pending.length,
        processingReports: processing.length,
        completedReports: completed.length,
        deliveredReports: delivered.length,
        failedReports: failed.length
      };
    } catch (error) {
      console.error('Error getting delivery stats:', error);
      return {
        totalReports: 0,
        pendingReports: 0,
        processingReports: 0,
        completedReports: 0,
        deliveredReports: 0,
        failedReports: 0
      };
    }
  }
}

export const reportDeliveryService = new ReportDeliveryService();
export default reportDeliveryService;
