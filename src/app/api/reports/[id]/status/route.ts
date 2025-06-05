import { NextRequest, NextResponse } from 'next/server';
import { vehicleReportService } from '@/lib/services';

/**
 * GET /api/reports/[id]/status
 * Get the status of a specific report
 */
export async function GET(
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

    console.log('Checking report status for ID:', reportId);

    // Find the report
    const report = await vehicleReportService.findById(reportId);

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

    // Return report status information
    const statusData = {
      id: report.id,
      vin: report.vin,
      status: report.status,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      reportType: report.reportType ? {
        id: report.reportType.id,
        name: report.reportType.name,
        code: report.reportType.code,
      } : null,
      hasReportData: !!report.reportData,
      isComplete: report.status === 'completed' && !!report.reportData,
    };

    console.log('Report status retrieved:', {
      id: statusData.id,
      status: statusData.status,
      isComplete: statusData.isComplete,
    });

    return NextResponse.json({
      success: true,
      data: statusData
    });

  } catch (error: any) {
    console.error('Error checking report status:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to check report status',
        details: [{ field: 'status', message: 'An unexpected error occurred' }]
      },
      { status: 500 }
    );
  }
}
