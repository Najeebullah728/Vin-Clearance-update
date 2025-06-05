import prisma from '../prisma';
import { Prisma } from '@prisma/client';
import { NotificationType } from '../db/models/Notification';

/**
 * Types for notification service
 */
export interface NotificationData {
  userId: number;
  title: string;
  message: string;
  type?: NotificationType | 'payment' | 'admin_login' | 'vin_request';
  isRead?: boolean;
  link?: string;
  metadata?: any;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  category?: 'general' | 'payment' | 'admin' | 'system' | 'user_activity';
  soundEnabled?: boolean;
}

export interface NotificationFilters {
  userId?: number;
  isRead?: boolean;
  type?: NotificationType | 'payment' | 'admin_login' | 'vin_request';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  category?: 'general' | 'payment' | 'admin' | 'system' | 'user_activity';
}

/**
 * Service for handling notification-related operations
 */
export const notificationService = {
  /**
   * Create a new notification
   */
  createNotification: async (data: NotificationData) => {
    // For now, only use fields that exist in the current database schema
    return prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type || 'info',
        isRead: data.isRead || false,
        link: data.link,
        // TODO: Add metadata, priority, category, soundEnabled after database migration
      },
    });
  },

  /**
   * Get notifications with pagination and filtering
   */
  getNotifications: async (
    page = 1,
    limit = 10,
    filters?: NotificationFilters
  ) => {
    const skip = (page - 1) * limit;
    
    // Build where clause based on filters
    const where: Prisma.NotificationWhereInput = {};

    if (filters) {
      if (filters.userId !== undefined) where.userId = filters.userId;
      if (filters.isRead !== undefined) where.isRead = filters.isRead;
      if (filters.type) where.type = filters.type;
      if (filters.priority) where.priority = filters.priority;
      if (filters.category) where.category = filters.category;
    }
    
    // Get notifications (user relation not available in current schema)
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    // Manually fetch user information if needed
    const notificationsWithUsers = await Promise.all(
      notifications.map(async (notification) => {
        try {
          const user = await prisma.user.findUnique({
            where: { id: notification.userId },
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          });
          return {
            ...notification,
            user,
          };
        } catch (error) {
          console.warn(`Failed to fetch user for notification ${notification.id}:`, error);
          return notification;
        }
      })
    );
    
    // Get total count for pagination
    const total = await prisma.notification.count({ where });
    
    return {
      notifications: notificationsWithUsers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Get notifications for a specific user
   */
  getUserNotifications: async (
    userId: number,
    page = 1,
    limit = 10,
    isRead?: boolean
  ) => {
    const where: Prisma.NotificationWhereInput = { userId };
    
    if (isRead !== undefined) {
      where.isRead = isRead;
    }
    
    const skip = (page - 1) * limit;
    
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });
    
    const total = await prisma.notification.count({ where });
    
    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Get unread notifications count for a user
   */
  getUnreadCount: async (userId: number) => {
    return prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  },

  /**
   * Mark a notification as read
   */
  markAsRead: async (id: number) => {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  },

  /**
   * Mark a notification as unread
   */
  markAsUnread: async (id: number) => {
    return prisma.notification.update({
      where: { id },
      data: { isRead: false },
    });
  },

  /**
   * Mark all notifications as read for a user
   */
  markAllAsRead: async (userId: number) => {
    return prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });
  },

  /**
   * Delete a notification
   */
  deleteNotification: async (id: number) => {
    return prisma.notification.delete({
      where: { id },
    });
  },
};

export default notificationService;
