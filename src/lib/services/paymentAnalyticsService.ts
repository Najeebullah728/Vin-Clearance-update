import prisma from '@/lib/prisma';

export interface PaymentMetrics {
  totalRevenue: number;
  transactionCount: number;
  averageTransaction: number;
  successRate: number;
  refundRate: number;
  chargebackRate: number;
}

export interface PaymentTrend {
  date: string;
  revenue: number;
  transactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  refunds: number;
}

export interface PaymentMethodStats {
  method: string;
  revenue: number;
  transactions: number;
  successRate: number;
}

export interface RevenueBreakdown {
  reportType: string;
  revenue: number;
  transactions: number;
  percentage: number;
}

export interface GeographicData {
  country: string;
  countryCode: string;
  revenue: number;
  transactions: number;
  averageOrderValue: number;
}

export interface HourlyDistribution {
  hour: number;
  transactions: number;
  revenue: number;
}

export interface ConversionFunnel {
  stage: string;
  count: number;
  percentage: number;
}

export interface PaymentAnalytics {
  metrics: PaymentMetrics;
  trends: PaymentTrend[];
  paymentMethods: PaymentMethodStats[];
  revenueBreakdown: RevenueBreakdown[];
  topCustomers: Array<{
    userId: number;
    email: string;
    totalSpent: number;
    transactionCount: number;
  }>;
  geographicData: GeographicData[];
  hourlyDistribution: HourlyDistribution[];
  conversionFunnel: ConversionFunnel[];
  recentTransactions: Array<{
    id: number;
    amount: number;
    status: string;
    createdAt: Date;
    user: { email: string };
    report: { vin: string };
  }>;
}

export const paymentAnalyticsService = {
  /**
   * Get comprehensive payment analytics for a date range
   */
  async getAnalytics(
    dateFrom: Date,
    dateTo: Date,
    groupBy: 'day' | 'week' | 'month' | 'year' = 'day'
  ): Promise<PaymentAnalytics> {
    // Get basic metrics
    const metrics = await this.getPaymentMetrics(dateFrom, dateTo);

    // Get trends data
    const trends = await this.getPaymentTrends(dateFrom, dateTo, groupBy);

    // Get payment method statistics
    const paymentMethods = await this.getPaymentMethodStats(dateFrom, dateTo);

    // Get revenue breakdown by report type
    const revenueBreakdown = await this.getRevenueBreakdown(dateFrom, dateTo);

    // Get top customers
    const topCustomers = await this.getTopCustomers(dateFrom, dateTo);

    // Get geographic data
    const geographicData = await this.getGeographicData(dateFrom, dateTo);

    // Get hourly distribution
    const hourlyDistribution = await this.getHourlyDistribution(dateFrom, dateTo);

    // Get conversion funnel
    const conversionFunnel = await this.getConversionFunnel(dateFrom, dateTo);

    // Get recent transactions
    const recentTransactions = await this.getRecentTransactions(10);

    return {
      metrics,
      trends,
      paymentMethods,
      revenueBreakdown,
      topCustomers,
      geographicData,
      hourlyDistribution,
      conversionFunnel,
      recentTransactions,
    };
  },

  /**
   * Get basic payment metrics
   */
  async getPaymentMetrics(dateFrom: Date, dateTo: Date): Promise<PaymentMetrics> {
    try {
      const payments = await prisma.payment.findMany({
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
        },
        select: {
          amount: true,
          status: true,
        },
      });

      const totalRevenue = payments
        .filter(p => p.status === 'complete')
        .reduce((sum, p) => sum + p.amount, 0);

      const transactionCount = payments.length;
      const successfulTransactions = payments.filter(p => p.status === 'complete').length;
      const failedTransactions = payments.filter(p => p.status === 'failed').length;
      const refundedTransactions = payments.filter(p => p.status === 'refunded').length;

      const averageTransaction = successfulTransactions > 0 ? totalRevenue / successfulTransactions : 0;
      const successRate = transactionCount > 0 ? (successfulTransactions / transactionCount) * 100 : 0;
      const refundRate = successfulTransactions > 0 ? (refundedTransactions / successfulTransactions) * 100 : 0;
      const chargebackRate = 0; // Would need chargeback data

      return {
        totalRevenue,
        transactionCount,
        averageTransaction,
        successRate,
        refundRate,
        chargebackRate,
      };
    } catch (error) {
      console.error('Error fetching payment metrics:', error);
      // Return default metrics on error
      return {
        totalRevenue: 0,
        transactionCount: 0,
        averageTransaction: 0,
        successRate: 0,
        refundRate: 0,
        chargebackRate: 0,
      };
    }
  },

  /**
   * Get payment trends over time
   */
  async getPaymentTrends(
    dateFrom: Date,
    dateTo: Date,
    groupBy: 'day' | 'week' | 'month' | 'year'
  ): Promise<PaymentTrend[]> {
    try {
      // This would be more complex in a real implementation with proper SQL grouping
      const payments = await prisma.payment.findMany({
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
        },
        select: {
          amount: true,
          status: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      });

      // Group payments by date
      const groupedPayments = new Map<string, PaymentTrend>();

      payments.forEach(payment => {
        const dateKey = this.formatDateForGrouping(payment.createdAt, groupBy);

        if (!groupedPayments.has(dateKey)) {
          groupedPayments.set(dateKey, {
            date: dateKey,
            revenue: 0,
            transactions: 0,
            successfulTransactions: 0,
            failedTransactions: 0,
            refunds: 0,
          });
        }

        const trend = groupedPayments.get(dateKey)!;
        trend.transactions++;

        if (payment.status === 'complete') {
          trend.revenue += payment.amount;
          trend.successfulTransactions++;
        } else if (payment.status === 'failed') {
          trend.failedTransactions++;
        } else if (payment.status === 'refunded') {
          trend.refunds++;
        }
      });

      return Array.from(groupedPayments.values());
    } catch (error) {
      console.error('Error fetching payment trends:', error);
      // Return empty array on error
      return [];
    }
  },

  /**
   * Get payment method statistics
   */
  async getPaymentMethodStats(dateFrom: Date, dateTo: Date): Promise<PaymentMethodStats[]> {
    try {
      const payments = await prisma.payment.findMany({
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
        },
        select: {
          amount: true,
          status: true,
          paymentMethod: true,
        },
      });

      const methodStats = new Map<string, PaymentMethodStats>();

      payments.forEach(payment => {
        const method = payment.paymentMethod || 'unknown';

        if (!methodStats.has(method)) {
          methodStats.set(method, {
            method,
            revenue: 0,
            transactions: 0,
            successRate: 0,
          });
        }

        const stats = methodStats.get(method)!;
        stats.transactions++;

        if (payment.status === 'complete') {
          stats.revenue += payment.amount;
        }
      });

      // Calculate success rates
      methodStats.forEach(stats => {
        const successfulTransactions = payments.filter(
          p => p.paymentMethod === stats.method && p.status === 'complete'
        ).length;
        stats.successRate = stats.transactions > 0 ? (successfulTransactions / stats.transactions) * 100 : 0;
      });

      return Array.from(methodStats.values());
    } catch (error) {
      console.error('Error fetching payment method stats:', error);
      // Return empty array on error
      return [];
    }
  },

  /**
   * Get revenue breakdown by report type
   */
  async getRevenueBreakdown(dateFrom: Date, dateTo: Date): Promise<RevenueBreakdown[]> {
    try {
      // Get payments without includes to avoid null relation issues
      const payments = await prisma.payment.findMany({
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
          status: 'complete',
        },
        select: {
          id: true,
          amount: true,
          reportId: true,
        },
      });

      // If no payments, return empty array
      if (payments.length === 0) {
        return [];
      }

      // Get report and report type data separately
      const reportIds = payments.map(p => p.reportId).filter(Boolean) as number[];
      const reports = reportIds.length > 0 ? await prisma.vehicleReport.findMany({
        where: { id: { in: reportIds } },
        select: {
          id: true,
          reportTypeId: true,
        },
      }) : [];

      const reportTypeIds = reports.map(r => r.reportTypeId).filter(Boolean) as number[];
      const reportTypes = reportTypeIds.length > 0 ? await prisma.reportType.findMany({
        where: { id: { in: reportTypeIds } },
        select: { id: true, name: true },
      }) : [];

      const breakdown = new Map<string, RevenueBreakdown>();
      let totalRevenue = 0;

      payments.forEach(payment => {
        const report = reports.find(r => r.id === payment.reportId);
        const reportType = report ? reportTypes.find(rt => rt.id === report.reportTypeId) : null;
        const reportTypeName = reportType?.name || 'Unknown';

        totalRevenue += payment.amount;

        if (!breakdown.has(reportTypeName)) {
          breakdown.set(reportTypeName, {
            reportType: reportTypeName,
            revenue: 0,
            transactions: 0,
            percentage: 0,
          });
        }

        const item = breakdown.get(reportTypeName)!;
        item.revenue += payment.amount;
        item.transactions++;
      });

      // Calculate percentages
      breakdown.forEach(item => {
        item.percentage = totalRevenue > 0 ? (item.revenue / totalRevenue) * 100 : 0;
      });

      return Array.from(breakdown.values()).sort((a, b) => b.revenue - a.revenue);
    } catch (error) {
      console.error('Error fetching revenue breakdown:', error);
      // Return empty array on error
      return [];
    }
  },

  /**
   * Get top customers by spending
   */
  async getTopCustomers(dateFrom: Date, dateTo: Date, limit: number = 10) {
    const result = await prisma.payment.groupBy({
      by: ['userId'],
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
        status: 'complete',
      },
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          amount: 'desc',
        },
      },
      take: limit,
    });

    // Get user details
    const userIds = result.map(r => r.userId).filter(Boolean) as number[];
    const users = await prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        email: true,
      },
    });

    return result.map(item => {
      const user = users.find(u => u.id === item.userId);
      return {
        userId: item.userId || 0,
        email: user?.email || 'Unknown',
        totalSpent: item._sum.amount || 0,
        transactionCount: item._count.id,
      };
    });
  },

  /**
   * Get geographic distribution of payments
   */
  async getGeographicData(dateFrom: Date, dateTo: Date): Promise<GeographicData[]> {
    try {
      // Get payments without includes to avoid null relation issues
      const payments = await prisma.payment.findMany({
        where: {
          createdAt: {
            gte: dateFrom,
            lte: dateTo,
          },
          status: 'complete',
        },
        select: {
          id: true,
          amount: true,
          userId: true,
        },
      });

      // If no payments, return empty array
      if (payments.length === 0) {
        return [];
      }

      // Get user data separately
      const userIds = payments.map(p => p.userId).filter(Boolean) as number[];
      const users = userIds.length > 0 ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, country: true },
      }) : [];

      const geoStats = new Map<string, GeographicData>();

      payments.forEach(payment => {
        const user = users.find(u => u.id === payment.userId);
        const country = user?.country || 'Unknown';
        const countryCode = this.getCountryCode(country);

        if (!geoStats.has(country)) {
          geoStats.set(country, {
            country,
            countryCode,
            revenue: 0,
            transactions: 0,
            averageOrderValue: 0,
          });
        }

        const stats = geoStats.get(country)!;
        stats.revenue += payment.amount;
        stats.transactions++;
      });

      // Calculate average order values
      geoStats.forEach(stats => {
        stats.averageOrderValue = stats.transactions > 0 ? stats.revenue / stats.transactions : 0;
      });

      return Array.from(geoStats.values()).sort((a, b) => b.revenue - a.revenue);
    } catch (error) {
      console.error('Error fetching geographic data:', error);
      // Return empty array on error
      return [];
    }
  },

  /**
   * Get hourly distribution of transactions
   */
  async getHourlyDistribution(dateFrom: Date, dateTo: Date): Promise<HourlyDistribution[]> {
    const payments = await prisma.payment.findMany({
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      select: {
        amount: true,
        status: true,
        createdAt: true,
      },
    });

    const hourlyStats = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      transactions: 0,
      revenue: 0,
    }));

    payments.forEach(payment => {
      const hour = payment.createdAt.getHours();
      hourlyStats[hour].transactions++;
      if (payment.status === 'complete') {
        hourlyStats[hour].revenue += payment.amount;
      }
    });

    return hourlyStats;
  },

  /**
   * Get conversion funnel data
   */
  async getConversionFunnel(dateFrom: Date, dateTo: Date): Promise<ConversionFunnel[]> {
    // This would require tracking user journey events
    // For now, we'll return mock data based on payment completion rates
    const totalPayments = await prisma.payment.count({
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    const completedPayments = await prisma.payment.count({
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
        status: 'complete',
      },
    });

    // Mock funnel data - in reality this would come from analytics tracking
    const estimatedVisitors = Math.floor(totalPayments * 5); // Assume 20% conversion from visit to payment attempt
    const estimatedCheckoutStarts = Math.floor(totalPayments * 1.5); // Assume 67% start checkout
    const estimatedPaymentInfo = Math.floor(totalPayments * 1.2); // Assume 83% enter payment info

    return [
      {
        stage: 'Visited Pricing Page',
        count: estimatedVisitors,
        percentage: 100,
      },
      {
        stage: 'Started Checkout',
        count: estimatedCheckoutStarts,
        percentage: (estimatedCheckoutStarts / estimatedVisitors) * 100,
      },
      {
        stage: 'Entered Payment Info',
        count: estimatedPaymentInfo,
        percentage: (estimatedPaymentInfo / estimatedVisitors) * 100,
      },
      {
        stage: 'Completed Payment',
        count: completedPayments,
        percentage: (completedPayments / estimatedVisitors) * 100,
      },
    ];
  },

  /**
   * Get recent transactions
   */
  async getRecentTransactions(limit: number = 10) {
    try {
      // First get payments without includes to avoid null relation issues
      const payments = await prisma.payment.findMany({
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          amount: true,
          status: true,
          createdAt: true,
          userId: true,
          reportId: true,
        },
      });

      // If no payments found, return empty array
      if (payments.length === 0) {
        return [];
      }

      // Get user and report data separately
      const userIds = payments.map(p => p.userId).filter(Boolean) as number[];
      const reportIds = payments.map(p => p.reportId).filter(Boolean) as number[];

      const users = userIds.length > 0 ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, email: true },
      }) : [];

      const reports = reportIds.length > 0 ? await prisma.vehicleReport.findMany({
        where: { id: { in: reportIds } },
        select: { id: true, vin: true },
      }) : [];

      // Transform the data to handle null relations
      return payments.map(payment => {
        const user = users.find(u => u.id === payment.userId);
        const report = reports.find(r => r.id === payment.reportId);

        return {
          id: payment.id,
          amount: payment.amount,
          status: payment.status,
          createdAt: payment.createdAt,
          user: user ? { email: user.email } : { email: 'Unknown' },
          report: report ? { vin: report.vin } : { vin: 'N/A' },
        };
      });
    } catch (error) {
      console.error('Error fetching recent transactions:', error);
      // Return empty array on error
      return [];
    }
  },

  /**
   * Get country code from country name
   */
  private getCountryCode(country: string): string {
    const countryCodes: Record<string, string> = {
      'United States': 'US',
      'Canada': 'CA',
      'United Kingdom': 'GB',
      'Australia': 'AU',
      'Germany': 'DE',
      'France': 'FR',
      'Japan': 'JP',
      'Brazil': 'BR',
      'India': 'IN',
      'China': 'CN',
    };
    return countryCodes[country] || 'XX';
  },

  /**
   * Format date for grouping
   */
  private formatDateForGrouping(date: Date, groupBy: 'day' | 'week' | 'month' | 'year'): string {
    switch (groupBy) {
      case 'day':
        return date.toISOString().split('T')[0];
      case 'week':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        return weekStart.toISOString().split('T')[0];
      case 'month':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      case 'year':
        return String(date.getFullYear());
      default:
        return date.toISOString().split('T')[0];
    }
  },
};

export default paymentAnalyticsService;
