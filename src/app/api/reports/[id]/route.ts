import { NextRequest, NextResponse } from 'next/server';
import { vehicleReportService } from '@/lib/services';

interface Params {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/reports/[id]
 * Get a vehicle report by ID
 */
export async function GET(request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const { id } = await params;
    const detailed = request.nextUrl.searchParams.get('detailed') === 'true';

    console.log(`Fetching report with ID: ${id}, detailed: ${detailed}`);

    let report;

    if (detailed) {
      // Get detailed report with report type information
      report = await vehicleReportService.findByIdWithDetails(Number(id));
    } else {
      report = await vehicleReportService.findById(Number(id));
    }

    console.log('Found report:', report);

    if (!report) {
      console.log(`Report with ID ${id} not found`);
      return NextResponse.json(
        {
          success: false,
          error: 'Report not found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error(`Error fetching report:`, error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch report'
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/reports/[id]
 * Update a vehicle report
 */
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;
    const data = await request.json();

    // Check if report exists
    const existingReport = await vehicleReportService.findById(Number(id));
    if (!existingReport) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Update the report
    const updatedReport = await vehicleReportService.update(Number(id), data);

    return NextResponse.json({
      success: true,
      message: 'Report updated successfully',
      data: updatedReport
    });
  } catch (error) {
    console.error(`Error updating report:`, error);
    return NextResponse.json(
      { error: 'Failed to update report' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/reports/[id]
 * Update a vehicle report status
 */
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;
    const data = await request.json();

    // Check if report exists
    const existingReport = await vehicleReportService.findById(Number(id));
    if (!existingReport) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    if (!data.status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    // Update the report status
    const updatedReport = await vehicleReportService.updateStatus(Number(id), data.status);

    return NextResponse.json({
      success: true,
      message: `Report status updated to ${data.status}`,
      data: updatedReport
    });
  } catch (error) {
    console.error(`Error updating report status:`, error);
    return NextResponse.json(
      { error: 'Failed to update report status' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/reports/[id]
 * Delete a vehicle report
 */
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;

    // Check if report exists
    const existingReport = await vehicleReportService.findById(Number(id));
    if (!existingReport) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Delete the report
    await vehicleReportService.delete(Number(id));

    return NextResponse.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    console.error(`Error deleting report:`, error);
    return NextResponse.json(
      { error: 'Failed to delete report' },
      { status: 500 }
    );
  }
}
