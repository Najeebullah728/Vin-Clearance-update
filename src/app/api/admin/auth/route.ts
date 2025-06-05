import { NextRequest, NextResponse } from 'next/server';
import { userService, adminService, passwordService } from '@/lib/services';
import { realTimeNotificationService } from '@/lib/services/realTimeNotificationService';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { rateLimiter } from '@/lib/middleware/rateLimiter';

/**
 * POST /api/admin/auth
 * Admin login endpoint
 */
export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResult = rateLimiter(request);
    if (rateLimitResult instanceof NextResponse) {
      return rateLimitResult;
    }

    const data = await request.json();
    const { email, password } = data;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        {
          status: 400,
          headers: rateLimitResult.headers
        }
      );
    }

    // Find user by email
    const user = await userService.findByEmail(email);

    // Use constant-time comparison to prevent timing attacks
    // Don't reveal whether the email exists or not
    if (!user) {
      // Add a small delay to prevent timing attacks
      await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 100));

      return NextResponse.json(
        { error: 'Invalid credentials' },
        {
          status: 401,
          headers: rateLimitResult.headers
        }
      );
    }

    // Check if user is an admin
    if (!user.isAdmin) {
      // Log unauthorized access attempt
      const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
      await adminService.logAction({
        userId: user.id,
        action: 'login',
        entity: 'system',
        entityId: 'admin',
        details: 'Unauthorized admin login attempt',
        ipAddress,
        userAgent,
      });

      return NextResponse.json(
        { error: 'Invalid credentials' },
        {
          status: 401,
          headers: rateLimitResult.headers
        }
      );
    }

    // Verify the password using bcrypt
    const isPasswordValid = await passwordService.verifyPassword(password, user.password);

    if (!isPasswordValid) {
      // Log failed login attempt
      const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
      await adminService.logAction({
        userId: user.id,
        action: 'login',
        entity: 'system',
        entityId: 'admin',
        details: 'Failed admin login attempt - invalid password',
        ipAddress,
        userAgent,
      });

      return NextResponse.json(
        { error: 'Invalid credentials' },
        {
          status: 401,
          headers: rateLimitResult.headers
        }
      );
    }

    // Generate a secure random session token
    const sessionToken = crypto.randomBytes(64).toString('hex');

    // Set session cookie with secure settings - await cookies() to fix Next.js dynamic API error
    const cookieStore = await cookies();
    cookieStore.set({
      name: 'admin-session',
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 1, // 1 day (shorter session for security)
    });

    // Log the successful login action
    const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
    await adminService.logAction({
      userId: user.id,
      action: 'login',
      entity: 'system',
      entityId: 'admin',
      details: 'Admin login successful',
      ipAddress,
      userAgent,
    });

    // Send real-time notification to other admins about the login
    try {
      await realTimeNotificationService.notifyAdminLogin({
        adminId: user.id,
        sessionId: sessionToken,
        ipAddress,
        userAgent,
      });
    } catch (notificationError) {
      console.error('Failed to send admin login notification:', notificationError);
      // Don't fail the login if notification fails
    }

    return NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    }, {
      headers: rateLimitResult.headers
    });
  } catch (error) {
    console.error('Error during admin login:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/auth
 * Admin logout endpoint
 */
export async function DELETE(request: NextRequest) {
  try {
    // Clear the session cookie - await cookies() to fix Next.js dynamic API error
    const cookieStore = await cookies();
    cookieStore.delete('admin-session');

    return NextResponse.json({
      message: 'Logout successful',
    });
  } catch (error) {
    console.error('Error during admin logout:', error);
    return NextResponse.json(
      { error: 'Logout failed' },
      { status: 500 }
    );
  }
}
