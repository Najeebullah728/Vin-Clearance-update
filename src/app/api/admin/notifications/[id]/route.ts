import { NextRequest, NextResponse } from 'next/server';
import { notificationService, adminService } from '@/lib/services';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/notifications/[id]
 * Get a specific notification by ID
 * Protected route - only accessible by admin users
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // Get the notification ID from the URL
    const { id } = await params;
    const notificationId = parseInt(id);

    if (isNaN(notificationId)) {
      return NextResponse.json(
        { error: 'Invalid notification ID' },
        { status: 400 }
      );
    }

    // Get the notification
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!notification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    // Get the admin user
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
        entity: 'notification',
        entityId: notificationId.toString(),
        details: `Admin viewed notification: ${notification.title}`,
        ipAddress,
        userAgent,
      });
    }

    return NextResponse.json({ notification });
  } catch (error) {
    console.error('Error fetching notification:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notification' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/notifications/[id]
 * Update a notification (mark as read/unread)
 * Protected route - only accessible by admin users
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // Get the notification ID from the URL
    const { id } = await params;
    const notificationId = parseInt(id);

    if (isNaN(notificationId)) {
      return NextResponse.json(
        { error: 'Invalid notification ID' },
        { status: 400 }
      );
    }

    // Parse request body
    const data = await request.json();
    
    // Check if the notification exists
    const existingNotification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!existingNotification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    // Update the notification
    let updatedNotification;
    if (data.isRead !== undefined) {
      if (data.isRead) {
        updatedNotification = await notificationService.markAsRead(notificationId);
      } else {
        updatedNotification = await notificationService.markAsUnread(notificationId);
      }
    } else {
      return NextResponse.json(
        { error: 'No valid update parameters provided' },
        { status: 400 }
      );
    }

    // Get the admin user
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
        action: 'update',
        entity: 'notification',
        entityId: notificationId.toString(),
        details: `Admin marked notification as ${data.isRead ? 'read' : 'unread'}: ${existingNotification.title}`,
        ipAddress,
        userAgent,
      });
    }

    return NextResponse.json({
      notification: updatedNotification,
      message: `Notification marked as ${data.isRead ? 'read' : 'unread'} successfully`,
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/notifications/[id]
 * Delete a notification
 * Protected route - only accessible by admin users
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // Get the notification ID from the URL
    const { id } = await params;
    const notificationId = parseInt(id);

    if (isNaN(notificationId)) {
      return NextResponse.json(
        { error: 'Invalid notification ID' },
        { status: 400 }
      );
    }

    // Check if the notification exists
    const existingNotification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!existingNotification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    // Delete the notification
    await notificationService.deleteNotification(notificationId);

    // Get the admin user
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
        action: 'delete',
        entity: 'notification',
        entityId: notificationId.toString(),
        details: `Admin deleted notification: ${existingNotification.title}`,
        ipAddress,
        userAgent,
      });
    }

    return NextResponse.json({
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return NextResponse.json(
      { error: 'Failed to delete notification' },
      { status: 500 }
    );
  }
}
