import { NextRequest, NextResponse } from 'next/server';
import { vehicleReportService, vinTrxService } from '@/lib/services';
import { EmailService } from '@/lib/services/emailService';

/**
 * POST /api/reports/[id]/deliver
 * Mark a report as delivered and send confirmation email with transaction receipt
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reportId = parseInt(params.id, 10);

    if (isNaN(reportId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid report ID',
          details: [{ field: 'id', message: 'Report ID must be a valid number' }]
        },
        { status: 400 }
      );
    }

    console.log('Marking report as delivered for ID:', reportId);

    // Find the report with user and report type information
    const report = await vehicleReportService.getDetailedReport(reportId);

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          error: 'Report not found',
          details: [{ field: 'id', message: 'Report with this ID does not exist' }]
        },
        { status: 404 }
      );
    }

    // Check if report is completed
    if (report.status !== 'completed') {
      return NextResponse.json(
        {
          success: false,
          error: 'Report must be completed before delivery',
          details: [{ field: 'status', message: 'Only completed reports can be marked as delivered' }]
        },
        { status: 400 }
      );
    }

    // Check if already delivered
    if (report.status === 'delivered') {
      return NextResponse.json(
        {
          success: false,
          error: 'Report already delivered',
          details: [{ field: 'status', message: 'This report has already been marked as delivered' }]
        },
        { status: 400 }
      );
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
    try {
      const emailService = new EmailService();
      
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
                      `TXN-${reportId}-${Date.now()}`,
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
                    `${process.env.NEXTAUTH_URL}/api/reports/${reportId}/download` : 
                    undefined,
      };

      if (emailData.customerEmail) {
        const emailSent = await emailService.sendReportDeliveryConfirmation(emailData);
        
        if (emailSent) {
          console.log('Delivery confirmation email sent successfully');
        } else {
          // Failed to send delivery confirmation email - silently skip
        }
      } else {
        // No customer email found, silently skip delivery confirmation email
      }
    } catch (error) {
      console.error('Error sending delivery confirmation email:', error);
      // Don't fail the delivery process if email fails
    }

    return NextResponse.json({
      success: true,
      message: 'Report marked as delivered successfully',
      data: {
        id: report.id,
        vin: report.vin,
        status: 'delivered',
        deliveredAt: new Date().toISOString(),
      }
    });

  } catch (error: any) {
    console.error('Error marking report as delivered:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to mark report as delivered',
        details: [{ field: 'delivery', message: 'An unexpected error occurred' }]
      },
      { status: 500 }
    );
  }
}
