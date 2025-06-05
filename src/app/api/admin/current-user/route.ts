import { NextRequest, NextResponse } from 'next/server';
import { userService, adminService } from '@/lib/services';
import { cookies } from 'next/headers';

/**
 * GET /api/admin/current-user
 * Get the current admin user based on the session cookie
 */
export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated - await cookies() to fix Next.js dynamic API error
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('admin-session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // In a real application, you would validate the session token against a database
    // For this example, we'll just check if the cookie exists and return a mock user
    // This is a simplified approach for demonstration purposes

    // Get the user ID from the request (in a real app, you would decode this from the session token)
    // For now, we'll get the first admin user from the database
    const adminUsers = await userService.findAll();
    const adminUser = adminUsers.find(user => user.isAdmin);

    if (!adminUser) {
      return NextResponse.json(
        { error: 'Admin user not found' },
        { status: 404 }
      );
    }

    // Log the action
    const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
    await adminService.logAction({
      userId: adminUser.id,
      action: 'view',
      entity: 'user',
      entityId: adminUser.id.toString(),
      details: 'Admin user profile viewed',
      ipAddress,
      userAgent,
    });

    // Return the user data (excluding sensitive information)
    return NextResponse.json({
      user: {
        id: adminUser.id,
        email: adminUser.email,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        isAdmin: adminUser.isAdmin,
      },
    });
  } catch (error) {
    console.error('Error fetching current user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch current user' },
      { status: 500 }
    );
  }
}
