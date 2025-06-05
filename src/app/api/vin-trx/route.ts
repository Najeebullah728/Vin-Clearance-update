import { NextRequest, NextResponse } from 'next/server';
import prisma, { checkDatabaseConnection, executeWithRetry } from '@/lib/db-pool';
import { z } from 'zod';

// Query schema for filtering vin_trx records
const vinTrxQuerySchema = z.object({
  page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
  limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
  email: z.string().optional(),
  vin: z.string().optional(),
  user_id: z.string().optional().transform((val) => val ? parseInt(val, 10) : undefined),
  status: z.string().optional(),
  report_status: z.string().optional(),
  payer: z.string().optional(),
  country: z.string().optional(),
  pack: z.string().optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  search: z.string().optional(),
  sort_by: z.enum(['id', 'name', 'email', 'vin', 'amount', 'date', 'status']).optional().default('id'),
  sort_order: z.enum(['asc', 'desc']).optional().default('asc'),
});

/**
 * GET /api/vin-trx
 * Read vin_trx table with optional filtering and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const queryParams = Object.fromEntries(searchParams.entries());

    // Validate query parameters
    const validatedQuery = vinTrxQuerySchema.parse(queryParams);

    const {
      page,
      limit,
      email,
      vin,
      user_id,
      status,
      report_status,
      payer,
      country,
      pack,
      date_from,
      date_to,
      search,
      sort_by,
      sort_order
    } = validatedQuery;

    // Fast database connection check with 2-second timeout
    const isConnected = await checkDatabaseConnection(2000);
    if (!isConnected) {
      return NextResponse.json({
        success: false,
        error: 'Database connection failed',
        message: 'Please ensure MySQL server is running on localhost:3306',
        data: [],
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalCount: 0,
          limit,
          hasNextPage: false,
          hasPrevPage: false,
        },
      }, { status: 503 });
    }

    // Build where clause
    const where: any = {};

    if (email) {
      where.email = { contains: email };
    }

    if (vin) {
      where.vin = { contains: vin };
    }

    if (user_id) {
      where.user_id = user_id;
    }

    if (status) {
      where.status = { contains: status };
    }

    if (report_status) {
      where.report_status = { contains: report_status };
    }

    if (payer) {
      where.payer = { contains: payer };
    }

    if (country) {
      where.country = { contains: country };
    }

    if (pack) {
      where.pack = { contains: pack };
    }

    // Date range filtering
    if (date_from || date_to) {
      where.date = {};
      if (date_from) {
        where.date.gte = new Date(date_from);
      }
      if (date_to) {
        where.date.lte = new Date(date_to + 'T23:59:59.999Z');
      }
    }

    // Global search across multiple fields
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { vin: { contains: search } },
        { phone: { contains: search } },
        { country: { contains: search } },
        { pack: { contains: search } },
        { payer: { contains: search } },
        { status: { contains: search } },
        { report_status: { contains: search } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build order by clause
    const orderBy: any = {};
    orderBy[sort_by] = sort_order;

    // Execute optimized queries with retry and timeout
    const [totalCount, vinTrxRecords] = await Promise.all([
      executeWithRetry(() => prisma.vinTrx.count({ where }), 2, 3000),
      executeWithRetry(() => prisma.vinTrx.findMany({
        where,
        orderBy,
        skip,
        take: Math.min(limit, 100), // Cap limit to prevent large queries
        select: {
          // Only select needed fields for better performance
          id: true,
          name: true,
          email: true,
          user_id: true,
          phone: true,
          vin: true,
          country: true,
          pack: true,
          quantity: true,
          amount: true,
          payer: true,
          date: true,
          status: true,
          report_status: true,
        },
      }), 2, 3000)
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    const response = NextResponse.json({
      success: true,
      data: vinTrxRecords,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNextPage,
        hasPrevPage,
      },
      filters: {
        email,
        vin,
        user_id,
        status,
        report_status,
        payer,
        country,
        pack,
        date_from,
        date_to,
        search,
        sort_by,
        sort_order,
      },
    });

    // Add caching headers for better performance
    response.headers.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');

    return response;
  } catch (error) {
    console.error('Error reading vin_trx table:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    // Handle database connection errors specifically
    if (error instanceof Error && error.message.includes('Can\'t reach database server')) {
      return NextResponse.json({
        success: false,
        error: 'Database connection failed',
        message: 'Please ensure MySQL server is running on localhost:3306',
        data: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalCount: 0,
          limit: 10,
          hasNextPage: false,
          hasPrevPage: false,
        },
      }, { status: 503 });
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to read vin_trx table',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/vin-trx
 * Create a new vin_trx record
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Create validation schema for vin_trx creation
    const createVinTrxSchema = z.object({
      name: z.string().optional(),
      email: z.string().email().optional(),
      user_id: z.number().optional(),
      phone: z.string().optional(),
      vin: z.string().max(17).optional(),
      country: z.string().max(100).optional(),
      pack: z.string().max(100).optional(),
      quantity: z.number().optional(),
      amount: z.number().optional(),
      payer: z.string().optional(),
      date: z.string().datetime().optional(),
      status: z.string().max(50).optional(),
      report_status: z.string().max(50).optional(),
    });

    const validatedData = createVinTrxSchema.parse(body);

    // Convert date string to Date object if provided
    const data: any = { ...validatedData };
    if (data.date) {
      data.date = new Date(data.date);
    }

    const newRecord = await prisma.vinTrx.create({
      data,
    });

    return NextResponse.json({
      success: true,
      message: 'VIN transaction record created successfully',
      data: newRecord,
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error creating vin_trx record:', error);
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid data provided',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create vin_trx record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
