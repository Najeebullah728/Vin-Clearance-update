import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/vin-trx-stats
 * Get comprehensive statistics for VIN transactions from the real database
 */
export async function GET() {
  try {
    // Get basic counts
    const [
      totalRecords,
      totalRevenue,
      statusCounts,
      reportStatusCounts,
      recentTransactions,
      monthlyStats
    ] = await Promise.all([
      // Total count
      prisma.vinTrx.count(),

      // Total revenue
      prisma.vinTrx.aggregate({
        _sum: { amount: true },
        _avg: { amount: true },
        where: {
          amount: { not: null }
        }
      }),

      // Count by status
      prisma.vinTrx.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      // Count by report status
      prisma.vinTrx.groupBy({
        by: ['report_status'],
        _count: { report_status: true },
      }),

      // Recent transactions
      prisma.vinTrx.findMany({
        orderBy: { date: 'desc' },
        take: 10,
        select: {
          id: true,
          name: true,
          email: true,
          vin: true,
          amount: true,
          status: true,
          report_status: true,
          date: true,
        }
      }),

      // Monthly statistics (last 12 months) - Using Prisma aggregation instead of raw SQL
      prisma.vinTrx.groupBy({
        by: ['date'],
        _count: { id: true },
        _sum: { amount: true },
        where: {
          date: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
            not: null
          }
        },
        orderBy: { date: 'desc' },
        take: 12
      })
    ]);

    // Process status counts
    const statusStats = {
      Complete: 0,
      Pending: 0,
      Processing: 0,
      Failed: 0,
      Other: 0
    };

    statusCounts.forEach(stat => {
      const status = stat.status;
      if (status && statusStats.hasOwnProperty(status)) {
        statusStats[status as keyof typeof statusStats] = stat._count.status;
      } else {
        statusStats.Other += stat._count.status;
      }
    });

    // Process report status counts
    const reportStatusStats = {
      Delivered: 0,
      Processing: 0,
      Pending: 0,
      Failed: 0,
      Other: 0
    };

    reportStatusCounts.forEach(stat => {
      const reportStatus = stat.report_status;
      if (reportStatus && reportStatusStats.hasOwnProperty(reportStatus)) {
        reportStatusStats[reportStatus as keyof typeof reportStatusStats] = stat._count.report_status;
      } else {
        reportStatusStats.Other += stat._count.report_status;
      }
    });

    // Calculate date ranges
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get time-based statistics
    const [todayStats, weekStats, monthStats] = await Promise.all([
      prisma.vinTrx.aggregate({
        _count: { id: true },
        _sum: { amount: true },
        where: {
          date: { gte: today }
        }
      }),
      prisma.vinTrx.aggregate({
        _count: { id: true },
        _sum: { amount: true },
        where: {
          date: { gte: thisWeek }
        }
      }),
      prisma.vinTrx.aggregate({
        _count: { id: true },
        _sum: { amount: true },
        where: {
          date: { gte: thisMonth }
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalRecords,
          totalRevenue: Number(totalRevenue._sum.amount || 0),
          averageTransaction: Number(totalRevenue._avg.amount || 0),
          completionRate: totalRecords > 0 ? (statusStats.Complete / totalRecords * 100).toFixed(1) : 0
        },
        statusBreakdown: statusStats,
        reportStatusBreakdown: reportStatusStats,
        timeBasedStats: {
          today: {
            count: Number(todayStats._count.id),
            revenue: Number(todayStats._sum.amount || 0)
          },
          thisWeek: {
            count: Number(weekStats._count.id),
            revenue: Number(weekStats._sum.amount || 0)
          },
          thisMonth: {
            count: Number(monthStats._count.id),
            revenue: Number(monthStats._sum.amount || 0)
          }
        },
        recentTransactions: recentTransactions.map(tx => ({
          ...tx,
          amount: tx.amount ? Number(tx.amount) : 0
        })),
        monthlyTrends: Array.isArray(monthlyStats) ? monthlyStats.map(stat => ({
          month: stat.date ? new Date(stat.date).toISOString().substring(0, 7) : 'Unknown',
          count: Number(stat._count.id),
          revenue: Number(stat._sum.amount || 0)
        })) : [],
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error fetching VIN transaction statistics:', error);

    return NextResponse.json({
      success: false,
      error: 'Failed to fetch VIN transaction statistics',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
