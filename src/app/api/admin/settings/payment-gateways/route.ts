import { NextRequest, NextResponse } from 'next/server';
import { adminSettingsService } from '@/lib/services/adminSettingsService';
import { withAdminAuth, AdminAuthMiddleware, adminValidationSchemas } from '@/lib/middleware/adminAuth';
import { withCSRFProtection } from '@/lib/security/csrf';
import { withValidation } from '@/lib/middleware/validation';
import { adminService } from '@/lib/services';
import { z } from 'zod';

/**
 * GET /api/admin/settings/payment-gateways
 * Get payment gateway settings
 * Protected route - requires admin authentication (no CSRF needed for GET)
 */
export const GET = withAdminAuth(
  async (request: NextRequest, { user }): Promise<NextResponse> => {
      try {
        // Log the access for audit trail
        await AdminAuthMiddleware.logAdminAction(
          request,
          user,
          'view',
          'payment_gateway_settings',
          'all',
          'Admin viewed payment gateway settings'
        );

        const settings = await adminSettingsService.getPaymentGatewaySettings();

        return NextResponse.json({
          success: true,
          data: settings,
          message: 'Payment gateway settings retrieved successfully'
        });
      } catch (error) {
        console.error('Error fetching payment gateway settings:', error);

        // Log the error for audit trail
        await AdminAuthMiddleware.logAdminAction(
          request,
          user,
          'view_error',
          'payment_gateway_settings',
          'all',
          `Failed to fetch payment gateway settings: ${error instanceof Error ? error.message : 'Unknown error'}`
        );

        return NextResponse.json(
          {
            success: false,
            error: 'Failed to fetch payment gateway settings',
            details: error instanceof Error ? error.message : 'Unknown error',
            code: 'FETCH_SETTINGS_FAILED'
          },
          { status: 500 }
        );
      }
    },
    'settings.read' // Required permission
  );

/**
 * PUT /api/admin/settings/payment-gateways
 * Update payment gateway settings
 * Protected route - requires admin authentication, CSRF protection, and input validation
 */
export const PUT = withCSRFProtection(
  withAdminAuth(
    async (request: NextRequest, { user }: { user: any }): Promise<NextResponse> => {
      try {
        // Parse and validate request body
        const body = await request.json();

        // Validate the body against the schema
        const validation = adminValidationSchemas.paymentGatewaySettings.safeParse(body);
        if (!validation.success) {
          return NextResponse.json(
            {
              success: false,
              error: 'Validation failed',
              code: 'VALIDATION_FAILED',
              details: validation.error.errors.map((err) => ({
                field: err.path.join('.'),
                message: err.message,
              }))
            },
            { status: 400 }
          );
        }

        const validatedBody = validation.data;

        // Get current settings for comparison
        const currentSettings = await adminSettingsService.getPaymentGatewaySettings();

        // Validate business rules
        const finalSettings = { ...currentSettings, ...validatedBody };

        if (!finalSettings.authorizeNetEnabled && !finalSettings.stripeEnabled) {
          return NextResponse.json(
            {
              success: false,
              error: 'At least one payment gateway must remain enabled',
              code: 'VALIDATION_FAILED',
              details: [
                {
                  field: 'paymentGateways',
                  message: 'Cannot disable all payment gateways'
                }
              ]
            },
            { status: 400 }
          );
        }

        // Get request metadata for logging
        const { ipAddress, userAgent } = adminService.getRequestMetadata(request);

        // Update the settings with user context for logging
        const success = await adminSettingsService.updatePaymentGatewaySettings(
          validatedBody,
          user.id,
          ipAddress,
          userAgent
        );

        if (!success) {
          // Log the failure
          await AdminAuthMiddleware.logAdminAction(
            request,
            user,
            'update_error',
            'payment_gateway_settings',
            'all',
            'Failed to update payment gateway settings in database',
            currentSettings,
            validatedBody
          );

          return NextResponse.json(
            {
              success: false,
              error: 'Failed to update payment gateway settings',
              code: 'UPDATE_FAILED'
            },
            { status: 500 }
          );
        }

        // Get the updated settings
        const updatedSettings = await adminSettingsService.getPaymentGatewaySettings();

        // Log the successful update for audit trail
        await AdminAuthMiddleware.logAdminAction(
          request,
          user,
          'update',
          'payment_gateway_settings',
          'all',
          'Payment gateway settings updated successfully',
          currentSettings,
          updatedSettings
        );

        return NextResponse.json({
          success: true,
          data: updatedSettings,
          message: 'Payment gateway settings updated successfully',
        });
      } catch (error) {
        console.error('Error updating payment gateway settings:', error);

        // Log the error for audit trail
        await AdminAuthMiddleware.logAdminAction(
          request,
          user,
          'update_error',
          'payment_gateway_settings',
          'all',
          `Failed to update payment gateway settings: ${error instanceof Error ? error.message : 'Unknown error'}`,
          undefined,
          undefined
        );

        return NextResponse.json(
          {
            success: false,
            error: 'Failed to update payment gateway settings',
            details: error instanceof Error ? error.message : 'Unknown error',
            code: 'UPDATE_SETTINGS_FAILED'
          },
          { status: 500 }
        );
      }
    },
    'settings.write' // Required permission
  )
);
