import { NextRequest, NextResponse } from 'next/server';
import { withValidation } from '@/lib/middleware/validation';
import { z } from 'zod';
import paymentAnalyticsService from '@/lib/services/paymentAnalyticsService';

const exportSchema = z.object({
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  groupBy: z.enum(['day', 'week', 'month', 'year']).default('day'),
  format: z.enum(['csv', 'pdf']).default('csv'),
});

/**
 * GET /api/admin/analytics/payments/export
 * Export payment analytics data
 */
export async function GET(request: NextRequest) {
  try {
    // Extract query parameters from URL
    const { searchParams } = new URL(request.url);
    const query = {
      dateFrom: searchParams.get('dateFrom') || '',
      dateTo: searchParams.get('dateTo') || '',
      groupBy: searchParams.get('groupBy') || 'day',
      format: searchParams.get('format') || 'csv',
    };

    // Validate query parameters
    const validation = exportSchema.safeParse(query);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          details: validation.error.errors,
        },
        { status: 400 }
      );
    }

    const dateFrom = new Date(query.dateFrom);
    const dateTo = new Date(query.dateTo);
    const groupBy = query.groupBy;
    const format = query.format;

      // Validate date range
      if (dateFrom > dateTo) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid date range',
            details: [{ field: 'dateFrom', message: 'Start date must be before end date' }],
          },
          { status: 400 }
        );
      }

      const analytics = await paymentAnalyticsService.getAnalytics(dateFrom, dateTo, groupBy);

      if (format === 'csv') {
        const csv = generateCSV(analytics);

        return new NextResponse(csv, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="payment-analytics-${query.dateFrom}-to-${query.dateTo}.csv"`,
          },
        });
      } else if (format === 'pdf') {
        // For PDF generation, you would typically use a library like puppeteer or jsPDF
        // For now, we'll return a simple text response
        const pdfContent = generatePDFContent(analytics);

        return new NextResponse(pdfContent, {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="payment-analytics-${query.dateFrom}-to-${query.dateTo}.pdf"`,
          },
        });
      }

      return NextResponse.json(
        {
          success: false,
          error: 'Unsupported format',
        },
        { status: 400 }
      );
    } catch (error) {
      console.error('Error exporting payment analytics:', error);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to export payment analytics',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 500 }
      );
    }
}

function generateCSV(analytics: any): string {
  const lines: string[] = [];

  // Header
  lines.push('Payment Analytics Report');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');

  // Metrics
  lines.push('Key Metrics');
  lines.push('Metric,Value');
  lines.push(`Total Revenue,$${analytics.metrics.totalRevenue.toFixed(2)}`);
  lines.push(`Transaction Count,${analytics.metrics.transactionCount}`);
  lines.push(`Average Transaction,$${analytics.metrics.averageTransaction.toFixed(2)}`);
  lines.push(`Success Rate,${analytics.metrics.successRate.toFixed(2)}%`);
  lines.push(`Refund Rate,${analytics.metrics.refundRate.toFixed(2)}%`);
  lines.push('');

  // Trends
  lines.push('Revenue Trends');
  lines.push('Date,Revenue,Transactions,Successful,Failed,Refunds');
  analytics.trends.forEach((trend: any) => {
    lines.push(`${trend.date},$${trend.revenue.toFixed(2)},${trend.transactions},${trend.successfulTransactions},${trend.failedTransactions},${trend.refunds}`);
  });
  lines.push('');

  // Payment Methods
  lines.push('Payment Methods');
  lines.push('Method,Revenue,Transactions,Success Rate');
  analytics.paymentMethods.forEach((method: any) => {
    lines.push(`${method.method},$${method.revenue.toFixed(2)},${method.transactions},${method.successRate.toFixed(2)}%`);
  });
  lines.push('');

  // Revenue Breakdown
  lines.push('Revenue Breakdown by Report Type');
  lines.push('Report Type,Revenue,Transactions,Percentage');
  analytics.revenueBreakdown.forEach((item: any) => {
    lines.push(`${item.reportType},$${item.revenue.toFixed(2)},${item.transactions},${item.percentage.toFixed(2)}%`);
  });
  lines.push('');

  // Top Customers
  lines.push('Top Customers');
  lines.push('Email,Total Spent,Transaction Count,Average Order');
  analytics.topCustomers.forEach((customer: any) => {
    const avgOrder = customer.totalSpent / customer.transactionCount;
    lines.push(`${customer.email},$${customer.totalSpent.toFixed(2)},${customer.transactionCount},$${avgOrder.toFixed(2)}`);
  });

  return lines.join('\n');
}

function generatePDFContent(analytics: any): string {
  // This is a simplified PDF content generator
  // In a real application, you would use a proper PDF library
  const content = `
Payment Analytics Report
Generated: ${new Date().toISOString()}

KEY METRICS
-----------
Total Revenue: $${analytics.metrics.totalRevenue.toFixed(2)}
Transaction Count: ${analytics.metrics.transactionCount}
Average Transaction: $${analytics.metrics.averageTransaction.toFixed(2)}
Success Rate: ${analytics.metrics.successRate.toFixed(2)}%
Refund Rate: ${analytics.metrics.refundRate.toFixed(2)}%

PAYMENT METHODS
---------------
${analytics.paymentMethods.map((method: any) =>
  `${method.method}: $${method.revenue.toFixed(2)} (${method.transactions} transactions, ${method.successRate.toFixed(1)}% success)`
).join('\n')}

REVENUE BREAKDOWN
-----------------
${analytics.revenueBreakdown.map((item: any) =>
  `${item.reportType}: $${item.revenue.toFixed(2)} (${item.percentage.toFixed(1)}%)`
).join('\n')}

TOP CUSTOMERS
-------------
${analytics.topCustomers.map((customer: any) =>
  `${customer.email}: $${customer.totalSpent.toFixed(2)} (${customer.transactionCount} transactions)`
).join('\n')}
`;

  return content;
}
