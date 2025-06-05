import { NextRequest, NextResponse } from 'next/server';
import { notificationService, adminService } from '@/lib/services';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

/**
 * POST /api/admin/notifications/mark-all-read
 * Mark all notifications as read for the current admin user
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

    // Mark all notifications as read
    const result = await notificationService.markAllAsRead(adminUser.id);

    // Log the action
    const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
    await adminService.logAction({
      userId: adminUser.id,
      action: 'update',
      entity: 'notification',
      entityId: 'all',
      details: `Admin marked all notifications as read (${result.count} notifications)`,
      ipAddress,
      userAgent,
    });

    return NextResponse.json({
      message: `${result.count} notifications marked as read`,
      count: result.count,
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error marking all notifications as read:', error);
    }
    return NextResponse.json(
      { error: 'Failed to mark all notifications as read' },
      { status: 500 }
    );
  }
}
