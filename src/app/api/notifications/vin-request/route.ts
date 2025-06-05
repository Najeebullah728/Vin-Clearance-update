import { NextRequest, NextResponse } from 'next/server';
import { realTimeNotificationService } from '@/lib/services/realTimeNotificationService';

/**
 * POST /api/notifications/vin-request
 * Create a VIN request notification for admins
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { vin, userId, userEmail, reportType } = data;

    // Validate required fields
    if (!vin) {
      return NextResponse.json(
        { error: 'VIN is required' },
        { status: 400 }
      );
    }

    // Get request metadata
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    // Send VIN request notification to admins
    await realTimeNotificationService.notifyVinRequest({
      vin,
      userId,
      userEmail,
      ipAddress,
      userAgent,
    });

    return NextResponse.json({
      success: true,
      message: 'VIN request notification sent successfully',
    });

  } catch (error) {
    console.error('Error sending VIN request notification:', error);
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    );
  }
}
