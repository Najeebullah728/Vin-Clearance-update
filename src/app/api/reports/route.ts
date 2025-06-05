import { NextRequest, NextResponse } from 'next/server';
import { vehicleReportService, reportTypeService, userService } from '@/lib/services';
import { ReportStatus } from '@/lib/services/vehicleReportService';
import { validateQueryParams, validateRequestBody } from '@/lib/middleware/validation';
import { reportQuerySchema, createReportSchema } from '@/lib/schemas';

/**
 * GET /api/reports
 * Get all vehicle reports or filter by query parameters
 */
export async function GET(request: NextRequest) {
  try {
    // Validate query parameters
    const queryValidation = validateQueryParams(request, reportQuerySchema.partial());
    if (!queryValidation.success) {
      return NextResponse.json(queryValidation, { status: 400 });
    }

    const query = queryValidation.data;
    let reports;

    if (query?.vin) {
      reports = await vehicleReportService.findByVin(query.vin);
    } else if (query?.userId) {
      reports = await userService.getUserReports(query.userId);
    } else if (query?.status) {
      reports = await vehicleReportService.findByStatus(query.status as ReportStatus);
    } else {
      // Apply pagination and filtering
      const filters = {
        page: query?.page || 1,
        limit: query?.limit || 10,
        sortBy: query?.sortBy,
        sortOrder: query?.sortOrder || 'desc',
        dateFrom: query?.dateFrom,
        dateTo: query?.dateTo,
        search: query?.search,
      };
      reports = await vehicleReportService.findAllWithFilters(filters);
    }

    // Parse reportData JSON if it exists
    const processedReports = Array.isArray(reports) ? reports.map(report => {
      if (report.reportData && typeof report.reportData === 'string') {
        try {
          return {
            ...report,
            reportData: JSON.parse(report.reportData)
          };
        } catch {
          return report;
        }
      }
      return report;
    }) : [];

    return NextResponse.json({
      success: true,
      data: {
        reports: processedReports,
        count: processedReports.length,
        pagination: query ? {
          page: query.page,
          limit: query.limit,
          total: processedReports.length,
        } : undefined,
      },
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch reports',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reports
 * Create a new vehicle report
 */
export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/reports - Starting request processing');

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
      console.log('Raw request body:', body);
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid JSON in request body',
          details: [{ field: 'body', message: 'Request body must be valid JSON' }]
        },
        { status: 400 }
      );
    }

    // Validate the parsed body directly
    console.log('Validating request body...');
    try {
      const validatedBody = createReportSchema.parse(body);
      console.log('Validation successful:', validatedBody);
      body = validatedBody;
    } catch (validationError: any) {
      console.log('Validation failed with error:', validationError);
      console.log('Error details:', JSON.stringify(validationError, null, 2));

      if (validationError.errors) {
        console.log('Zod validation errors:', validationError.errors);
        return NextResponse.json(
          {
            success: false,
            error: 'Validation failed',
            details: validationError.errors.map((err: any) => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: [{ field: 'body', message: validationError.message || 'Invalid request data' }]
        },
        { status: 400 }
      );
    }

    console.log('Creating report with body:', body);
    let reportTypeId = body.reportTypeId;

    if (!reportTypeId) {
      // If reportTypeId is not provided but reportTypeCode is, look up the reportTypeId
      if (body.reportTypeCode) {
        console.log('Looking up report type by code:', body.reportTypeCode);
        try {
          const reportType = await reportTypeService.findByCode(body.reportTypeCode);
          console.log('Found report type:', reportType);
          if (reportType) {
            reportTypeId = reportType.id;
          } else {
            // Check if we have any report types at all
            const allReportTypes = await reportTypeService.findAll();
            console.log('All available report types:', allReportTypes);
            return NextResponse.json(
              {
                success: false,
                error: 'Invalid report type code',
                details: [{ field: 'reportTypeCode', message: `Report type code '${body.reportTypeCode}' not found. Available codes: ${allReportTypes.map(rt => rt.code).join(', ')}` }]
              },
              { status: 400 }
            );
          }
        } catch (dbError) {
          console.error('Database error while looking up report type:', dbError);
          return NextResponse.json(
            {
              success: false,
              error: 'Database error',
              details: [{ field: 'reportTypeCode', message: 'Failed to lookup report type' }]
            },
            { status: 500 }
          );
        }
      } else {
        return NextResponse.json(
          {
            success: false,
            error: 'Report type ID or code is required',
            details: [{ field: 'reportTypeId', message: 'Either reportTypeId or reportTypeCode must be provided' }]
          },
          { status: 400 }
        );
      }
    }

    // Create the report
    const reportData = {
      vin: body.vin,
      make: body.make,
      model: body.model,
      year: body.year,
      reportType: {
        connect: { id: reportTypeId }
      },
      user: body.userId ? {
        connect: { id: body.userId }
      } : undefined,
      status: 'pending' as const
    };

    console.log('Creating report with data:', reportData);
    const newReport = await vehicleReportService.create(reportData);
    console.log('Created report:', newReport);

    return NextResponse.json(
      {
        success: true,
        message: 'Report created successfully',
        data: {
          reportId: newReport.id,
          vin: newReport.vin,
          status: newReport.status,
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating report:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create report',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
