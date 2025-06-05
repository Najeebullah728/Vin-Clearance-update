import BaseModel from './BaseModel';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface NotificationData {
  id?: number;
  userId: number;
  title: string;
  message: string;
  type?: NotificationType;
  isRead?: boolean;
  link?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * Notification model for handling notification data
 */
export class Notification extends BaseModel<NotificationData> {
  constructor() {
    super('notifications');
  }

  /**
   * Find notifications by user ID
   * @param userId - The user ID
   * @returns An array of notifications
   */
  async findByUserId(userId: number): Promise<NotificationData[]> {
    return this.findByField('userId', userId);
  }

  /**
   * Find unread notifications by user ID
   * @param userId - The user ID
   * @returns An array of unread notifications
   */
  async findUnreadByUserId(userId: number): Promise<NotificationData[]> {
    const query = `SELECT * FROM ${this.tableName} WHERE userId = ? AND isRead = false ORDER BY createdAt DESC`;
    return this.executeQuery<NotificationData[]>(query, [userId]);
  }

  /**
   * Count unread notifications by user ID
   * @param userId - The user ID
   * @returns The count of unread notifications
   */
  async countUnreadByUserId(userId: number): Promise<number> {
    const query = `SELECT COUNT(*) as count FROM ${this.tableName} WHERE userId = ? AND isRead = false`;
    const result = await this.executeQuery<[{ count: number }]>(query, [userId]);
    return result[0]?.count || 0;
  }

  /**
   * Mark a notification as read
   * @param id - The notification ID
   * @returns The updated notification
   */
  async markAsRead(id: number): Promise<NotificationData | null> {
    return this.update(id, { isRead: true });
  }

  /**
   * Mark all notifications as read for a user
   * @param userId - The user ID
   * @returns The number of affected rows
   */
  async markAllAsRead(userId: number): Promise<number> {
    const query = `UPDATE ${this.tableName} SET isRead = true WHERE userId = ? AND isRead = false`;
    const result = await this.executeQuery<{ affectedRows: number }>(query, [userId]);
    return result.affectedRows || 0;
  }

  /**
   * Find notifications with pagination
   * @param page - The page number
   * @param limit - The number of items per page
   * @param userId - Optional user ID to filter by
   * @param isRead - Optional read status to filter by
   * @returns An object with notifications and pagination info
   */
  async findWithPagination(
    page: number = 1,
    limit: number = 10,
    userId?: number,
    isRead?: boolean
  ): Promise<{
    notifications: NotificationData[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }> {
    const offset = (page - 1) * limit;
    
    // Build WHERE clause
    let whereClause = '';
    const params: any[] = [];
    
    if (userId !== undefined) {
      whereClause += 'WHERE userId = ?';
      params.push(userId);
      
      if (isRead !== undefined) {
        whereClause += ' AND isRead = ?';
        params.push(isRead);
      }
    } else if (isRead !== undefined) {
      whereClause += 'WHERE isRead = ?';
      params.push(isRead);
    }
    
    // Get notifications
    const query = `
      SELECT * FROM ${this.tableName}
      ${whereClause}
      ORDER BY createdAt DESC
      LIMIT ? OFFSET ?
    `;
    
    // Add limit and offset to params
    params.push(limit, offset);
    
    const notifications = await this.executeQuery<NotificationData[]>(query, params);
    
    // Get total count
    const countQuery = `
      SELECT COUNT(*) as count FROM ${this.tableName}
      ${whereClause}
    `;
    
    // Remove limit and offset from params for count query
    const countParams = params.slice(0, -2);
    
    const countResult = await this.executeQuery<[{ count: number }]>(countQuery, countParams);
    const total = countResult[0]?.count || 0;
    
    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

export default new Notification();
