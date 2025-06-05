import { NextRequest, NextResponse } from 'next/server';
import { vehicleReportService, adminService } from '@/lib/services';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

/**
 * GET /api/admin/reports
 * Get all vehicle reports with pagination, filtering, and sorting
 * Protected route - only accessible by admin users
 */
export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('admin-session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || undefined;
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const vin = searchParams.get('vin') || undefined;
    const userId = searchParams.get('userId') ? parseInt(searchParams.get('userId') || '0') : undefined;

    // Validate pagination parameters
    if (isNaN(page) || page < 1) {
      return NextResponse.json(
        { error: 'Invalid page parameter' },
        { status: 400 }
      );
    }

    if (isNaN(limit) || limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Invalid limit parameter (must be between 1 and 100)' },
        { status: 400 }
      );
    }

    // Calculate offset
    const skip = (page - 1) * limit;

    // Build where clause based on filters
    const where: Prisma.VehicleReportWhereInput = {};
    
    if (status) {
      where.status = status as any;
    }
    
    if (vin) {
      where.vin = {
        contains: vin,
        mode: 'insensitive'
      };
    }
    
    if (userId) {
      where.userId = userId;
    }

    // Build order by clause
    const orderBy: Prisma.VehicleReportOrderByWithRelationInput = {};
    if (sortBy && ['id', 'vin', 'make', 'model', 'year', 'status', 'createdAt', 'updatedAt'].includes(sortBy)) {
      orderBy[sortBy as keyof Prisma.VehicleReportOrderByWithRelationInput] = sortOrder === 'asc' ? 'asc' : 'desc';
    } else {
      orderBy.createdAt = 'asc';
    }

    // Get reports with pagination
    const reports = await prisma.vehicleReport.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            country: true
          }
        },
        reportType: {
          select: {
            id: true,
            name: true,
            code: true,
            price: true,
            currency: true
          }
        }
      },
      orderBy,
      skip,
      take: limit
    });

    // Get total count for pagination
    const total = await prisma.vehicleReport.count({ where });

    // Get the admin user for logging
    const adminUsers = await prisma.user.findMany({
      where: { isAdmin: true },
      take: 1
    });
    
    const adminUser = adminUsers[0];
    
    if (adminUser) {
      // Log the action
      const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
      await adminService.logAction({
        userId: adminUser.id,
        action: 'view',
        entity: 'report',
        entityId: 'all',
        details: `Admin viewed reports list (page ${page}, limit ${limit})`,
        ipAddress,
        userAgent,
      });
    }

    // Return the reports with pagination info
    return NextResponse.json({
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      }
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}
