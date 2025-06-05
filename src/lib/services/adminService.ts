import prisma from '../prisma';
import { Prisma, User } from '@prisma/client';
import { NextRequest } from 'next/server';

/**
 * Types for admin service
 */
export type AdminLogAction =
  | 'login'
  | 'logout'
  | 'create'
  | 'update'
  | 'delete'
  | 'view'
  | 'export'
  | 'import'
  | 'settings_change';

export type AdminLogEntity =
  | 'user'
  | 'report'
  | 'payment'
  | 'report_type'
  | 'vin_transaction'
  | 'system';

export interface AdminLogData {
  userId: number;
  action: AdminLogAction;
  entity: AdminLogEntity;
  entityId: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalReports: number;
  totalPayments: number;
  recentUsers: User[];
  recentPayments: any[];
  revenueStats: {
    total: number;
    today: number;
    thisWeek: number;
    thisMonth: number;
  };
  reportStats: {
    total: number;
    pending: number;
    completed: number;
    failed: number;
  };
  vinTrxStats: {
    total: number;
    completed: number;
    pending: number;
    failed: number;
    totalRevenue: number;
    recentTransactions: any[];
  };
}

/**
 * Service for handling admin-related operations
 */
export const adminService = {
  /**
   * Log an admin action
   */
  logAction: async (data: AdminLogData) => {
    return prisma.adminLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        details: data.details,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });
  },

  /**
   * Get admin logs with pagination
   */
  getLogs: async (page = 1, limit = 20, filters?: Partial<AdminLogData>) => {
    const skip = (page - 1) * limit;

    // Build where clause based on filters
    const where: Prisma.AdminLogWhereInput = {};

    if (filters) {
      if (filters.userId) where.userId = filters.userId;
      if (filters.action) where.action = filters.action;
      if (filters.entity) where.entity = filters.entity;
      if (filters.entityId) where.entityId = filters.entityId;
    }

    // Get logs with user information
    const logs = await prisma.adminLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    // Get total count for pagination
    const total = await prisma.adminLog.count({ where });

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Get admin dashboard statistics
   */
  getStats: async (): Promise<AdminStats> => {
    try {
      // Get counts
      const totalUsers = await prisma.user.count();
      const totalReports = await prisma.vehicleReport.count();
      const totalPayments = await prisma.payment.count();

    // Get recent users
    const recentUsers = await prisma.user.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      take: 5,
    });

    // Get recent payments without relations to avoid null reference issues
    const recentPayments = await prisma.payment.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      take: 5,
      select: {
        id: true,
        userId: true,
        reportId: true,
        amount: true,
        currency: true,
        paymentMethod: true,
        transactionId: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Calculate revenue stats
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    today.setHours(0, 0, 0, 0); // Set to start of day

    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(now.getDate() - now.getDay());
    thisWeekStart.setHours(0, 0, 0, 0); // Set to start of day

    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    thisMonthStart.setHours(0, 0, 0, 0); // Set to start of day

    const allPayments = await prisma.payment.findMany({
      where: {
        status: 'complete',
      },
      select: {
        amount: true,
        createdAt: true,
      },
    });

    const totalRevenue = allPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const todayRevenue = allPayments
      .filter(payment => payment.createdAt >= today)
      .reduce((sum, payment) => sum + payment.amount, 0);
    const thisWeekRevenue = allPayments
      .filter(payment => payment.createdAt >= thisWeekStart)
      .reduce((sum, payment) => sum + payment.amount, 0);
    const thisMonthRevenue = allPayments
      .filter(payment => payment.createdAt >= thisMonthStart)
      .reduce((sum, payment) => sum + payment.amount, 0);

    // Get report stats
    const pendingReports = await prisma.vehicleReport.count({
      where: { status: 'pending' },
    });
    const completedReports = await prisma.vehicleReport.count({
      where: { status: 'completed' },
    });
    const failedReports = await prisma.vehicleReport.count({
      where: { status: 'failed' },
    });

    // Get VIN transaction stats (with error handling)
    let vinTrxStats = {
      total: 0,
      completed: 0,
      pending: 0,
      failed: 0,
      totalRevenue: 0,
      recentTransactions: [],
    };

    try {
      const totalVinTrx = await prisma.vinTrx.count();
      const completedVinTrx = await prisma.vinTrx.count({
        where: { status: 'Complete' },
      });
      const pendingVinTrx = await prisma.vinTrx.count({
        where: { status: 'Pending' },
      });
      const failedVinTrx = await prisma.vinTrx.count({
        where: { status: 'Failed' },
      });

      // Get VIN transaction revenue
      const vinTrxRevenue = await prisma.vinTrx.aggregate({
        _sum: { amount: true },
        where: { status: 'Complete' },
      });

      // Get recent VIN transactions
      const recentVinTrx = await prisma.vinTrx.findMany({
        orderBy: { date: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          vin: true,
          amount: true,
          status: true,
          date: true,
        },
      });

      vinTrxStats = {
        total: totalVinTrx,
        completed: completedVinTrx,
        pending: pendingVinTrx,
        failed: failedVinTrx,
        totalRevenue: vinTrxRevenue._sum.amount || 0,
        recentTransactions: recentVinTrx,
      };
    } catch (vinTrxError) {
      console.error('Error fetching VIN transaction stats:', vinTrxError);
      // vinTrxStats already has default values
    }

      return {
        totalUsers,
        totalReports,
        totalPayments,
        recentUsers,
        recentPayments,
        revenueStats: {
          total: totalRevenue,
          today: todayRevenue,
          thisWeek: thisWeekRevenue,
          thisMonth: thisMonthRevenue,
        },
        reportStats: {
          total: totalReports,
          pending: pendingReports,
          completed: completedReports,
          failed: failedReports,
        },
        vinTrxStats,
      };
    } catch (error) {
      console.error('Error in getStats:', error);
      throw error;
    }
  },

  /**
   * Extract client IP and user agent from request
   */
  getRequestMetadata: (req: NextRequest) => {
    const ipAddress = req.headers.get('x-forwarded-for') ||
                      req.headers.get('x-real-ip') ||
                      '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Unknown';

    return { ipAddress, userAgent };
  },
};

export default adminService;
