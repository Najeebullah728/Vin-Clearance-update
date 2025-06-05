import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

/**
 * Optimized database queries with proper indexing and pagination
 */

// Cached query results for frequently accessed data
const queryCache = new Map<string, { data: any; timestamp: number; ttl: number }>();

function getCachedQuery<T>(key: string): T | null {
  const cached = queryCache.get(key);
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    return cached.data;
  }
  queryCache.delete(key);
  return null;
}

function setCachedQuery<T>(key: string, data: T, ttlMs: number = 300000): void {
  queryCache.set(key, { data, timestamp: Date.now(), ttl: ttlMs });
}

export const optimizedQueries = {
  /**
   * Get reports with optimized joins and pagination
   */
  async getReportsWithPagination(params: {
    page: number;
    limit: number;
    status?: string;
    userId?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { page, limit, status, userId, sortBy = 'createdAt', sortOrder = 'asc' } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.VehicleReportWhereInput = {};
    if (status) where.status = status as any;
    if (userId) where.userId = userId;

    const orderBy: Prisma.VehicleReportOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    // Use transaction for consistent pagination
    const [reports, total] = await prisma.$transaction([
      prisma.vehicleReport.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          reportType: {
            select: {
              id: true,
              name: true,
              code: true,
              price: true,
              currency: true,
            },
          },
        },
      }),
      prisma.vehicleReport.count({ where }),
    ]);

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Get user dashboard data with optimized queries
   */
  async getUserDashboardData(userId: number) {
    const cacheKey = `user-dashboard-${userId}`;
    const cached = getCachedQuery(cacheKey);
    if (cached) return cached;

    const [user, recentReports, totalReports, totalSpent] = await prisma.$transaction([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          createdAt: true,
        },
      }),
      prisma.vehicleReport.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          reportType: {
            select: {
              name: true,
              price: true,
              currency: true,
            },
          },
        },
      }),
      prisma.vehicleReport.count({
        where: { userId },
      }),
      prisma.payment.aggregate({
        where: {
          userId,
          status: 'completed',
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const result = {
      user,
      recentReports,
      stats: {
        totalReports,
        totalSpent: totalSpent._sum.amount || 0,
      },
    };

    setCachedQuery(cacheKey, result, 300000); // 5 minutes cache
    return result;
  },

  /**
   * Get admin analytics with optimized aggregations
   */
  async getAdminAnalytics(dateFrom: Date, dateTo: Date) {
    const cacheKey = `admin-analytics-${dateFrom.toISOString()}-${dateTo.toISOString()}`;
    const cached = getCachedQuery(cacheKey);
    if (cached) return cached;

    const [
      userStats,
      reportStats,
      paymentStats,
      revenueByDay,
    ] = await prisma.$transaction([
      // User statistics
      prisma.user.aggregate({
        _count: true,
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
        },
      }),
      // Report statistics
      prisma.vehicleReport.groupBy({
        by: ['status'],
        _count: true,
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
        },
      }),
      // Payment statistics
      prisma.payment.aggregate({
        _count: true,
        _sum: {
          amount: true,
        },
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
          status: 'completed',
        },
      }),
      // Revenue by day
      prisma.$queryRaw<Array<{ date: string; revenue: number; count: number }>>`
        SELECT 
          DATE(createdAt) as date,
          SUM(amount) as revenue,
          COUNT(*) as count
        FROM payments 
        WHERE createdAt >= ${dateFrom} 
          AND createdAt <= ${dateTo}
          AND status = 'completed'
        GROUP BY DATE(createdAt)
        ORDER BY date ASC
      `,
    ]);

    const result = {
      userStats,
      reportStats,
      paymentStats,
      revenueByDay,
    };

    setCachedQuery(cacheKey, result, 600000); // 10 minutes cache
    return result;
  },

  /**
   * Search reports with full-text search optimization
   */
  async searchReports(query: string, limit: number = 20) {
    // Use database full-text search if available, otherwise fallback to LIKE
    const reports = await prisma.vehicleReport.findMany({
      where: {
        OR: [
          {
            vin: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            user: {
              email: {
                contains: query,
                mode: 'insensitive',
              },
            },
          },
          {
            user: {
              firstName: {
                contains: query,
                mode: 'insensitive',
              },
            },
          },
          {
            user: {
              lastName: {
                contains: query,
                mode: 'insensitive',
              },
            },
          },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        reportType: {
          select: {
            name: true,
            code: true,
          },
        },
      },
      take: limit,
      orderBy: {
        createdAt: 'asc',
      },
    });

    return reports;
  },

  /**
   * Get report statistics for admin dashboard
   */
  async getReportStatistics() {
    const cacheKey = 'report-statistics';
    const cached = getCachedQuery(cacheKey);
    if (cached) return cached;

    const [statusCounts, typeCounts, recentActivity] = await prisma.$transaction([
      prisma.vehicleReport.groupBy({
        by: ['status'],
        _count: true,
      }),
      prisma.vehicleReport.groupBy({
        by: ['reportTypeId'],
        _count: true,
        include: {
          reportType: {
            select: {
              name: true,
              code: true,
            },
          },
        },
      }),
      prisma.vehicleReport.findMany({
        take: 10,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          reportType: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

    const result = {
      statusCounts,
      typeCounts,
      recentActivity,
    };

    setCachedQuery(cacheKey, result, 180000); // 3 minutes cache
    return result;
  },

  /**
   * Clear cache for specific patterns
   */
  clearCache(pattern?: string) {
    if (pattern) {
      for (const key of queryCache.keys()) {
        if (key.includes(pattern)) {
          queryCache.delete(key);
        }
      }
    } else {
      queryCache.clear();
    }
  },
};
