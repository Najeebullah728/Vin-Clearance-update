import { NextRequest, NextResponse } from 'next/server';
import ReportType, { ReportTypeData } from '@/lib/db/models/ReportType';

interface Params {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/report-types/[id]
 * Get a report type by ID
 */
export async function GET(request: NextRequest, { params }: Params) {
  try {
    // Ensure params is properly awaited
    const { id } = await params;

    // Check if the ID is a code (string) or an ID (number)
    let reportType;
    if (isNaN(Number(id))) {
      reportType = await ReportType.findByCode(id);
    } else {
      reportType = await ReportType.findById(Number(id));
    }

    if (!reportType) {
      return NextResponse.json(
        { error: 'Report type not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ reportType });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      const { id } = await params;
      console.error(`Error fetching report type with ID ${id}:`, error);
    }
    return NextResponse.json(
      { error: 'Failed to fetch report type' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/report-types/[id]
 * Update a report type
 */
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    // Ensure params is properly awaited
    const id = await Promise.resolve(params.id);
    const data = await request.json();

    // Check if report type exists
    const existingReportType = await ReportType.findById(Number(id));
    if (!existingReportType) {
      return NextResponse.json(
        { error: 'Report type not found' },
        { status: 404 }
      );
    }

    // If code is being changed, check if the new code already exists
    if (data.code && data.code !== existingReportType.code) {
      const reportTypeWithCode = await ReportType.findByCode(data.code);
      if (reportTypeWithCode && reportTypeWithCode.id !== Number(id)) {
        return NextResponse.json(
          { error: 'Report type with this code already exists' },
          { status: 409 }
        );
      }
    }

    // Update the report type
    const affectedRows = await ReportType.updateReportType(Number(id), data as Partial<ReportTypeData>);

    return NextResponse.json({
      message: 'Report type updated successfully',
      affectedRows
    });
  } catch (error) {
    console.error(`Error updating report type with ID ${params.id}:`, error);
    return NextResponse.json(
      { error: 'Failed to update report type' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/report-types/[id]
 * Delete a report type
 */
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    // Ensure params is properly awaited
    const id = await Promise.resolve(params.id);

    // Check if report type exists
    const existingReportType = await ReportType.findById(Number(id));
    if (!existingReportType) {
      return NextResponse.json(
        { error: 'Report type not found' },
        { status: 404 }
      );
    }

    // Delete the report type
    const affectedRows = await ReportType.delete(Number(id));

    return NextResponse.json({
      message: 'Report type deleted successfully',
      affectedRows
    });
  } catch (error) {
    console.error(`Error deleting report type with ID ${params.id}:`, error);
    return NextResponse.json(
      { error: 'Failed to delete report type' },
      { status: 500 }
    );
  }
}
