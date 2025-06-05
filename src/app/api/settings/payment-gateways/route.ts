import { NextResponse } from 'next/server';
import { adminSettingsService } from '@/lib/services/adminSettingsService';

/**
 * GET /api/settings/payment-gateways
 * Get public payment gateway settings (for frontend use)
 * This endpoint is accessible to all users to determine which payment methods to show
 */
export async function GET() {
  try {
    const settings = await adminSettingsService.getPaymentGatewaySettings();
    
    return NextResponse.json({
      success: true,
      data: {
        authorizeNetEnabled: settings.authorizeNetEnabled,
        stripeEnabled: settings.stripeEnabled,
      },
    });
  } catch (error) {
    console.error('Error fetching public payment gateway settings:', error);
    
    // Return default settings if there's an error
    return NextResponse.json({
      success: true,
      data: {
        authorizeNetEnabled: true,
        stripeEnabled: true,
      },
    });
  }
}

// Cache the response for 5 minutes to reduce database load
export const revalidate = 300;
