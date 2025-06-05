import { NextRequest, NextResponse } from 'next/server';
import { realTimeNotificationService } from '@/lib/services/realTimeNotificationService';

/**
 * POST /api/test/notification
 * Test endpoint to create sample notifications
 */
export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json();

    switch (type) {
      case 'payment':
        await realTimeNotificationService.notifyPaymentCompletion({
          userId: 1,
          paymentId: 'test_payment_' + Date.now(),
          vin: '1HGBH41JXMN109186',
          amount: 49.99,
          reportType: 'Premium Report',
          reportUrl: '/admin/reports/test',
        });
        break;

      case 'admin_login':
        await realTimeNotificationService.notifyAdminLogin({
          adminId: 1,
          sessionId: 'test_session_' + Date.now(),
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 Test Browser',
        });
        break;

      case 'vin_request':
        await realTimeNotificationService.notifyVinRequest({
          vin: '1HGBH41JXMN109186',
          userId: 1,
          userEmail: 'test@example.com',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 Test Browser',
        });
        break;

      case 'system':
        await realTimeNotificationService.notifySystem({
          title: 'System Test Notification',
          message: 'This is a test system notification to verify the notification system is working properly.',
          type: 'info',
          priority: 'normal',
          metadata: {
            testId: Date.now(),
            source: 'test_api',
          },
        });
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid notification type. Use: payment, admin_login, vin_request, or system' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: `Test ${type} notification sent successfully`,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Error sending test notification:', error);
    return NextResponse.json(
      { error: 'Failed to send test notification' },
      { status: 500 }
    );
  }
}
