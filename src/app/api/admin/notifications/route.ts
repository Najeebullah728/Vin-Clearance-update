import { NextRequest, NextResponse } from 'next/server';
import { notificationService, adminService } from '@/lib/services';
import { cookies } from 'next/headers';
import prisma, { checkDatabaseConnection, executeWithRetry } from '@/lib/db-pool';

/**
 * GET /api/admin/notifications
 * Get all notifications with pagination and filtering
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
    const isRead = searchParams.get('isRead') !== null
      ? searchParams.get('isRead') === 'true'
      : undefined;
    const type = searchParams.get('type') || undefined;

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

    // Fast database connection check with 2-second timeout
    const isConnected = await checkDatabaseConnection(2000);
    if (!isConnected) {
      return NextResponse.json({
        error: 'Database connection failed',
        message: 'Please ensure MySQL server is running on localhost:3306',
        notifications: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
      }, { status: 503 });
    }

    // Get the admin user
    const adminUsers = await prisma.user.findMany({
      where: { isAdmin: true },
      take: 1
    });

    const adminUser = adminUsers[0];

    if (!adminUser) {
      return NextResponse.json(
        { error: 'Admin user not found' },
        { status: 404 }
      );
    }

    // Get notifications
    const result = await notificationService.getNotifications(page, limit, {
      userId: adminUser.id,
      isRead: isRead as boolean | undefined,
      type: type as any,
    });

    // Log the action
    const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
    await adminService.logAction({
      userId: adminUser.id,
      action: 'view',
      entity: 'notification',
      entityId: 'all',
      details: `Admin viewed notifications list (page ${page}, limit ${limit})`,
      ipAddress,
      userAgent,
    });

    // Return the notifications with pagination info
    return NextResponse.json(result);
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error fetching notifications:', error);
    }

    // Handle database connection errors specifically
    if (error instanceof Error && error.message.includes('Can\'t reach database server')) {
      return NextResponse.json({
        error: 'Database connection failed',
        message: 'Please ensure MySQL server is running on localhost:3306',
        notifications: [],
        pagination: {
          page: 1,
          limit: 5,
          total: 0,
          totalPages: 0,
        },
      }, { status: 503 });
    }

    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/notifications
 * Create a new notification
 * Protected route - only accessible by admin users
 */
export async function POST(request: NextRequest) {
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

    // Get the admin user
    const adminUsers = await prisma.user.findMany({
      where: { isAdmin: true },
      take: 1
    });

    const adminUser = adminUsers[0];

    if (!adminUser) {
      return NextResponse.json(
        { error: 'Admin user not found' },
        { status: 404 }
      );
    }

    // Parse request body
    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.message || !data.userId) {
      return NextResponse.json(
        { error: 'Title, message, and userId are required' },
        { status: 400 }
      );
    }

    // Create notification
    const notification = await notificationService.createNotification({
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type || 'info',
      link: data.link,
    });

    // Log the action
    const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
    await adminService.logAction({
      userId: adminUser.id,
      action: 'create',
      entity: 'notification',
      entityId: notification.id.toString(),
      details: `Admin created notification: ${data.title}`,
      ipAddress,
      userAgent,
    });

    return NextResponse.json({
      notification,
      message: 'Notification created successfully',
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}
