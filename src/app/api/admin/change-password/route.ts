import { NextRequest, NextResponse } from 'next/server';
import { userService, adminService, passwordService } from '@/lib/services';
import { cookies } from 'next/headers';
import { rateLimiter } from '@/lib/middleware/rateLimiter';

/**
 * POST /api/admin/change-password
 * Change admin password endpoint
 */
export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResult = rateLimiter(request);
    if (rateLimitResult instanceof NextResponse) {
      return rateLimitResult;
    }

    // Check if user is authenticated - await cookies() to fix Next.js dynamic API error
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('admin-session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        {
          status: 401,
          headers: rateLimitResult.headers
        }
      );
    }

    const data = await request.json();
    const { userId, currentPassword, newPassword } = data;

    // Validate required fields
    if (!userId || !currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'User ID, current password, and new password are required' },
        {
          status: 400,
          headers: rateLimitResult.headers
        }
      );
    }

    // Find user by ID
    const user = await userService.findById(Number(userId));
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        {
          status: 404,
          headers: rateLimitResult.headers
        }
      );
    }

    // Check if user is an admin
    if (!user.isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        {
          status: 403,
          headers: rateLimitResult.headers
        }
      );
    }

    // Verify current password
    const isCurrentPasswordValid = await passwordService.verifyPassword(
      currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      // Log failed password change attempt
      const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
      await adminService.logAction({
        userId: user.id,
        action: 'update',
        entity: 'user',
        entityId: user.id.toString(),
        details: 'Failed password change attempt - invalid current password',
        ipAddress,
        userAgent,
      });

      return NextResponse.json(
        { error: 'Current password is incorrect' },
        {
          status: 401,
          headers: rateLimitResult.headers
        }
      );
    }

    // Validate new password strength
    const passwordValidation = passwordService.validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { error: passwordValidation.message },
        {
          status: 400,
          headers: rateLimitResult.headers
        }
      );
    }

    // Hash the new password
    const hashedPassword = await passwordService.hashPassword(newPassword);

    // Update the user's password
    await userService.update(user.id, {
      password: hashedPassword,
    });

    // Log the password change
    const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
    await adminService.logAction({
      userId: user.id,
      action: 'update',
      entity: 'user',
      entityId: user.id.toString(),
      details: 'Admin password changed successfully',
      ipAddress,
      userAgent,
    });

    return NextResponse.json(
      { message: 'Password changed successfully' },
      { headers: rateLimitResult.headers }
    );
  } catch (error) {
    console.error('Error during password change:', error);
    return NextResponse.json(
      { error: 'Password change failed' },
      { status: 500 }
    );
  }
}
