import { notificationService } from './notificationService';
import { NotificationType } from '../db/models/Notification';

export interface NotificationMetadata {
  paymentId?: string;
  vin?: string;
  amount?: number;
  reportType?: string;
  reportUrl?: string;
  adminId?: number;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  userId?: number;
  userEmail?: string;
  [key: string]: any;
}

export interface RealTimeNotificationData {
  title: string;
  message: string;
  type: NotificationType | 'payment' | 'admin_login' | 'vin_request';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  category?: 'general' | 'payment' | 'admin' | 'system' | 'user_activity';
  link?: string;
  metadata?: NotificationMetadata;
  soundEnabled?: boolean;
}

/**
 * Service for handling real-time notifications
 */
export const realTimeNotificationService = {
  /**
   * Create and broadcast a payment completion notification
   */
  notifyPaymentCompletion: async (data: {
    userId: number;
    paymentId: string;
    vin: string;
    amount: number;
    reportType: string;
    reportUrl?: string;
  }) => {
    const notification = await notificationService.createNotification({
      userId: data.userId,
      title: 'Payment Completed Successfully',
      message: `Payment of $${data.amount.toFixed(2)} for ${data.reportType} report (VIN: ${data.vin}) has been processed.`,
      type: 'payment' as any,
      link: data.reportUrl || `/report/${data.vin}`,
      metadata: {
        paymentId: data.paymentId,
        vin: data.vin,
        amount: data.amount,
        reportType: data.reportType,
        reportUrl: data.reportUrl,
      },
      priority: 'high',
      category: 'payment',
      soundEnabled: true,
    });

    // Broadcast to admin users
    await realTimeNotificationService.broadcastToAdmins({
      title: 'New Payment Received',
      message: `Payment of $${data.amount.toFixed(2)} received for VIN: ${data.vin}`,
      type: 'payment',
      priority: 'high',
      category: 'payment',
      metadata: {
        paymentId: data.paymentId,
        vin: data.vin,
        amount: data.amount,
        reportType: data.reportType,
        userId: data.userId,
      },
    });

    return notification;
  },

  /**
   * Create and broadcast an admin login notification
   */
  notifyAdminLogin: async (data: {
    adminId: number;
    sessionId: string;
    ipAddress: string;
    userAgent: string;
  }) => {
    const timestamp = new Date().toLocaleString();
    
    await realTimeNotificationService.broadcastToAdmins({
      title: 'Admin Login Detected',
      message: `Admin user logged in at ${timestamp} from IP: ${data.ipAddress}`,
      type: 'admin_login',
      priority: 'normal',
      category: 'admin',
      metadata: {
        adminId: data.adminId,
        sessionId: data.sessionId,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        timestamp,
      },
    });
  },

  /**
   * Create and broadcast a VIN request notification
   */
  notifyVinRequest: async (data: {
    vin: string;
    userId?: number;
    userEmail?: string;
    ipAddress: string;
    userAgent: string;
  }) => {
    const timestamp = new Date().toLocaleString();
    
    await realTimeNotificationService.broadcastToAdmins({
      title: 'New VIN Lookup Request',
      message: `VIN lookup requested for: ${data.vin}${data.userEmail ? ` by ${data.userEmail}` : ' by anonymous user'}`,
      type: 'vin_request',
      priority: 'normal',
      category: 'user_activity',
      metadata: {
        vin: data.vin,
        userId: data.userId,
        userEmail: data.userEmail,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        timestamp,
      },
    });
  },

  /**
   * Broadcast notification to all admin users
   */
  broadcastToAdmins: async (notificationData: RealTimeNotificationData) => {
    try {
      // Get all admin users
      const adminUsers = await realTimeNotificationService.getAdminUsers();
      
      // Create notifications for each admin
      const notifications = await Promise.all(
        adminUsers.map(admin =>
          notificationService.createNotification({
            userId: admin.id,
            title: notificationData.title,
            message: notificationData.message,
            type: notificationData.type as any,
            link: notificationData.link,
            metadata: notificationData.metadata,
            priority: notificationData.priority || 'normal',
            category: notificationData.category || 'general',
            soundEnabled: notificationData.soundEnabled !== false,
          })
        )
      );

      // If WebSocket server is available, broadcast in real-time
      if (typeof window === 'undefined') {
        // Server-side: broadcast via WebSocket or SSE
        realTimeNotificationService.broadcastViaWebSocket({
          type: 'notification',
          data: {
            ...notificationData,
            notifications,
          },
          timestamp: Date.now(),
        });
      }

      return notifications;
    } catch (error) {
      console.error('Failed to broadcast notification to admins:', error);
      throw error;
    }
  },

  /**
   * Get all admin users
   */
  getAdminUsers: async () => {
    // This would typically use Prisma to get admin users
    // For now, we'll use a placeholder implementation
    try {
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      
      const adminUsers = await prisma.user.findMany({
        where: { isAdmin: true },
        select: { id: true, email: true, firstName: true, lastName: true },
      });
      
      await prisma.$disconnect();
      return adminUsers;
    } catch (error) {
      console.error('Failed to get admin users:', error);
      return [];
    }
  },

  /**
   * Broadcast via WebSocket
   */
  broadcastViaWebSocket: (message: any) => {
    try {
      // Import WebSocket server dynamically to avoid issues in client-side code
      if (typeof window === 'undefined') {
        // Server-side only - for now just log the message
        console.log('Broadcasting WebSocket message (WebSocket server not yet implemented):', message);
        // TODO: Implement actual WebSocket broadcasting
        // import('@/lib/websocket/notificationServer').then(({ default: wsServer }) => {
        //   wsServer.broadcastToAdmins(message);
        // }).catch(error => {
        //   console.error('Failed to import WebSocket server:', error);
        // });
      }
    } catch (error) {
      console.error('Failed to broadcast via WebSocket:', error);
    }
  },

  /**
   * Create a system notification
   */
  notifySystem: async (data: {
    title: string;
    message: string;
    type?: NotificationType;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    metadata?: NotificationMetadata;
  }) => {
    await realTimeNotificationService.broadcastToAdmins({
      title: data.title,
      message: data.message,
      type: data.type || 'info',
      priority: data.priority || 'normal',
      category: 'system',
      metadata: data.metadata,
    });
  },
};

export default realTimeNotificationService;
