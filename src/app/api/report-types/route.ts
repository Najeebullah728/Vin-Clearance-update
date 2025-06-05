import { NextRequest, NextResponse } from 'next/server';
import { reportTypeService } from '@/lib/services';

/**
 * GET /api/report-types
 * Get all report types or filter by country
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const country = searchParams.get('country');
    const activeOnly = searchParams.get('active') === 'true';

    let reportTypes;

    if (country) {
      reportTypes = await reportTypeService.findByCountry(country);
    } else if (activeOnly) {
      reportTypes = await reportTypeService.findAllActive();
    } else {
      reportTypes = await reportTypeService.findAll();
    }

    // Parse features JSON if it exists
    const processedReportTypes = reportTypes.map(reportType => {
      if (reportType.features && typeof reportType.features === 'string') {
        try {
          return {
            ...reportType,
            features: JSON.parse(reportType.features)
          };
        } catch (e) {
          return reportType;
        }
      }
      return reportType;
    });

    return NextResponse.json({
      reportTypes: processedReportTypes,
      count: processedReportTypes.length
    });
  } catch (error) {
    console.error('Error fetching report types:', error);
    return NextResponse.json(
      { error: 'Failed to fetch report types' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/report-types
 * Create a new report type
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.name || !data.code || !data.price) {
      return NextResponse.json(
        { error: 'Name, code, and price are required' },
        { status: 400 }
      );
    }

    // Check if report type with the same code already exists
    const existingReportType = await reportTypeService.findByCode(data.code);
    if (existingReportType) {
      return NextResponse.json(
        { error: 'Report type with this code already exists' },
        { status: 409 }
      );
    }

    // Create the report type
    const reportTypeData = {
      name: data.name,
      code: data.code,
      description: data.description,
      price: data.price,
      currency: data.currency || 'USD',
      country: data.country,
      features: data.features ? JSON.stringify(data.features) : undefined,
      isActive: data.isActive !== undefined ? data.isActive : true
    };

    const newReportType = await reportTypeService.create(reportTypeData);

    return NextResponse.json(
      {
        message: 'Report type created successfully',
        reportTypeId: newReportType.id
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating report type:', error);
    return NextResponse.json(
      { error: 'Failed to create report type' },
      { status: 500 }
    );
  }
}
