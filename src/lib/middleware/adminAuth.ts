import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { userService, adminService } from '@/lib/services';
import { z } from 'zod';

export interface AuthenticatedUser {
  id: number;
  email: string;
  isAdmin: boolean;
  name?: string;
}

export interface AdminAuthContext {
  user: AuthenticatedUser;
  sessionToken: string;
}

/**
 * Admin authentication middleware
 * Validates session and ensures user has admin privileges
 */
export class AdminAuthMiddleware {
  /**
   * Authenticate admin user from session cookie
   */
  static async authenticateAdmin(request: NextRequest): Promise<{
    success: boolean;
    user?: AuthenticatedUser;
    sessionToken?: string;
    error?: string;
    statusCode?: number;
  }> {
    try {
      // Get session cookie
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get('admin-session');
      
      if (!sessionCookie?.value) {
        return {
          success: false,
          error: 'Authentication required',
          statusCode: 401
        };
      }

      const sessionToken = sessionCookie.value;

      // Validate session token format
      if (!sessionToken || sessionToken.length < 32) {
        return {
          success: false,
          error: 'Invalid session token',
          statusCode: 401
        };
      }

      // In a production app, you would validate the session token against a database
      // For now, we'll validate by checking if an admin user exists
      // TODO: Implement proper session storage and validation
      
      const adminUsers = await userService.findAll();
      const adminUser = adminUsers.find(user => user.isAdmin);

      if (!adminUser) {
        return {
          success: false,
          error: 'Admin user not found',
          statusCode: 404
        };
      }

      // Verify user is still active and admin
      if (!adminUser.isAdmin) {
        // Log unauthorized access attempt
        const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
        await adminService.logAction({
          userId: adminUser.id,
          action: 'unauthorized_access',
          entity: 'admin_api',
          entityId: request.url,
          details: 'User attempted to access admin API without admin privileges',
          ipAddress,
          userAgent,
        });

        return {
          success: false,
          error: 'Insufficient privileges',
          statusCode: 403
        };
      }

      return {
        success: true,
        user: {
          id: adminUser.id,
          email: adminUser.email,
          isAdmin: adminUser.isAdmin,
          name: adminUser.name || undefined,
        },
        sessionToken
      };
    } catch (error) {
      console.error('Admin authentication error:', error);
      return {
        success: false,
        error: 'Authentication failed',
        statusCode: 500
      };
    }
  }

  /**
   * Check if user has specific permission
   */
  static async hasPermission(
    user: AuthenticatedUser,
    permission: string
  ): Promise<boolean> {
    // For now, all admin users have all permissions
    // In a more complex system, you would check role-based permissions
    return user.isAdmin;
  }

  /**
   * Log admin action for audit trail
   */
  static async logAdminAction(
    request: NextRequest,
    user: AuthenticatedUser,
    action: string,
    entity: string,
    entityId: string,
    details: string,
    oldValue?: any,
    newValue?: any
  ): Promise<void> {
    try {
      const { ipAddress, userAgent } = adminService.getRequestMetadata(request);
      
      await adminService.logAction({
        userId: user.id,
        action,
        entity,
        entityId,
        details,
        ipAddress,
        userAgent,
        oldValue: oldValue ? JSON.stringify(oldValue) : undefined,
        newValue: newValue ? JSON.stringify(newValue) : undefined,
      });
    } catch (error) {
      console.error('Failed to log admin action:', error);
      // Don't throw error here as it shouldn't break the main operation
    }
  }
}

/**
 * Higher-order function to protect admin API routes
 */
export function withAdminAuth<T = any>(
  handler: (
    request: NextRequest,
    context: { user: AuthenticatedUser; sessionToken: string },
    ...args: any[]
  ) => Promise<NextResponse>,
  requiredPermission?: string
) {
  return async (request: NextRequest, ...args: any[]): Promise<NextResponse> => {
    try {
      // Authenticate admin user
      const authResult = await AdminAuthMiddleware.authenticateAdmin(request);
      
      if (!authResult.success || !authResult.user) {
        return NextResponse.json(
          { 
            success: false,
            error: authResult.error || 'Authentication failed',
            code: 'AUTH_FAILED'
          },
          { status: authResult.statusCode || 401 }
        );
      }

      // Check specific permission if required
      if (requiredPermission) {
        const hasPermission = await AdminAuthMiddleware.hasPermission(
          authResult.user,
          requiredPermission
        );

        if (!hasPermission) {
          // Log unauthorized access attempt
          await AdminAuthMiddleware.logAdminAction(
            request,
            authResult.user,
            'unauthorized_access',
            'admin_api',
            request.url,
            `User attempted to access ${requiredPermission} without permission`
          );

          return NextResponse.json(
            {
              success: false,
              error: 'Insufficient privileges',
              code: 'INSUFFICIENT_PRIVILEGES'
            },
            { status: 403 }
          );
        }
      }

      // Execute the handler with authenticated context
      return await handler(
        request,
        {
          user: authResult.user,
          sessionToken: authResult.sessionToken!
        },
        ...args
      );
    } catch (error) {
      console.error('Admin auth middleware error:', error);
      return NextResponse.json(
        {
          success: false,
          error: 'Internal server error',
          code: 'INTERNAL_ERROR'
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Validation schemas for admin operations
 */
export const adminValidationSchemas = {
  paymentGatewaySettings: z.object({
    authorizeNetEnabled: z.boolean().optional(),
    stripeEnabled: z.boolean().optional(),
  }).refine(
    (data) => {
      // Ensure at least one field is provided
      return data.authorizeNetEnabled !== undefined || data.stripeEnabled !== undefined;
    },
    {
      message: 'At least one payment gateway setting must be provided',
    }
  ),
};

export default AdminAuthMiddleware;
