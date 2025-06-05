'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  FaDollarSign,
  FaCreditCard,
  FaChartLine,
  FaPercentage,
  FaDownload,
  FaCalendarAlt,
  FaSpinner,
  FaExclamationTriangle,
  FaGlobe,
  FaSyncAlt,
} from 'react-icons/fa';

// Dynamically import Chart.js components to prevent SSR issues
const Line = dynamic(
  () => import('react-chartjs-2')
    .then(mod => ({ default: mod.Line }))
    .catch(error => {
      console.warn('Failed to load Line chart:', error);
      return { default: () => <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">Chart failed to load</div> };
    }),
  {
    ssr: false,
    loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg" />
  }
);

const Bar = dynamic(
  () => import('react-chartjs-2')
    .then(mod => ({ default: mod.Bar }))
    .catch(error => {
      console.warn('Failed to load Bar chart:', error);
      return { default: () => <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">Chart failed to load</div> };
    }),
  {
    ssr: false,
    loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg" />
  }
);

const Pie = dynamic(() => import('react-chartjs-2').then(mod => ({ default: mod.Pie })), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg" />
});

const Doughnut = dynamic(() => import('react-chartjs-2').then(mod => ({ default: mod.Doughnut })), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg" />
});

// Chart.js registration function
const registerChartJS = async () => {
  if (typeof window !== 'undefined') {
    const chartModule = await import('chart.js');
    const {
      Chart: ChartJS,
      CategoryScale,
      LinearScale,
      PointElement,
      LineElement,
      BarElement,
      Title,
      Tooltip,
      Legend,
      ArcElement,
      TimeScale,
    } = chartModule;

    await import('chartjs-adapter-date-fns');

    ChartJS.register(
      CategoryScale,
      LinearScale,
      PointElement,
      LineElement,
      BarElement,
      Title,
      Tooltip,
      Legend,
      ArcElement,
      TimeScale
    );
  }
};

interface PaymentMetrics {
  totalRevenue: number;
  transactionCount: number;
  averageTransaction: number;
  successRate: number;
  refundRate: number;
  chargebackRate: number;
}

interface PaymentTrend {
  date: string;
  revenue: number;
  transactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  refunds: number;
}

interface PaymentAnalyticsData {
  metrics: PaymentMetrics;
  trends: PaymentTrend[];
  paymentMethods: Array<{
    method: string;
    revenue: number;
    transactions: number;
    successRate: number;
  }>;
  revenueBreakdown: Array<{
    reportType: string;
    revenue: number;
    transactions: number;
    percentage: number;
  }>;
  topCustomers: Array<{
    userId: number;
    email: string;
    totalSpent: number;
    transactionCount: number;
  }>;
  geographicData: Array<{
    country: string;
    countryCode: string;
    revenue: number;
    transactions: number;
    averageOrderValue: number;
  }>;
  hourlyDistribution: Array<{
    hour: number;
    transactions: number;
    revenue: number;
  }>;
  conversionFunnel: Array<{
    stage: string;
    count: number;
    percentage: number;
  }>;
}

interface PaymentAnalyticsProps {
  dateFrom: string;
  dateTo: string;
  groupBy: 'day' | 'week' | 'month' | 'year';
}

export default function PaymentAnalytics({ dateFrom, dateTo, groupBy }: PaymentAnalyticsProps) {
  const [data, setData] = useState<PaymentAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [chartsReady, setChartsReady] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Register Chart.js components on client side
    registerChartJS().then(() => {
      setChartsReady(true);
    });
  }, []);

  useEffect(() => {
    if (chartsReady) {
      fetchAnalytics();
    }
  }, [dateFrom, dateTo, groupBy, chartsReady]);

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        fetchAnalytics(true); // Silent refresh
      }, 30000); // Refresh every 30 seconds
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoRefresh, dateFrom, dateTo, groupBy]);

  const fetchAnalytics = async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }

    try {
      const params = new URLSearchParams({
        dateFrom,
        dateTo,
        groupBy,
      });

      const response = await fetch(`/api/admin/analytics/payments?${params}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch analytics');
      }

      setData(result.data);
      setLastUpdated(new Date());
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  const exportData = async (format: 'csv' | 'pdf') => {
    try {
      const params = new URLSearchParams({
        dateFrom,
        dateTo,
        groupBy,
        format,
      });

      const response = await fetch(`/api/admin/analytics/payments/export?${params}`);

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payment-analytics-${dateFrom}-to-${dateTo}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  if (!chartsReady || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-primary-500 mx-auto mb-4" />
          <p className="text-gray-600">
            {!chartsReady ? 'Initializing charts...' : 'Loading payment analytics...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50/20 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <FaExclamationTriangle className="h-5 w-5 text-red-400 mr-3" />
          <div>
            <h3 className="text-sm font-medium text-red-800">
              Error Loading Analytics
            </h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header with Export Options and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Payment Analytics
          </h2>
          {lastUpdated && (
            <p className="text-sm text-gray-500 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center space-x-2">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium transition-colors duration-200 ${
              autoRefresh
                ? 'border-green-300 text-green-700 bg-green-50/20'
                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
            }`}
          >
            <FaSyncAlt className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
            Auto Refresh
          </button>
          <button
            onClick={() => fetchAnalytics()}
            disabled={isLoading}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
          >
            <FaSyncAlt className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => exportData('csv')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <FaDownload className="h-4 w-4 mr-2" />
            Export CSV
          </button>
          <button
            onClick={() => exportData('pdf')}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <FaDownload className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Revenue"
          value={`$${data.metrics.totalRevenue.toFixed(2)}`}
          icon={<FaDollarSign className="h-6 w-6 text-green-500" />}
          trend="+12.5%"
          trendUp={true}
        />
        <MetricCard
          title="Transactions"
          value={data.metrics.transactionCount.toString()}
          icon={<FaCreditCard className="h-6 w-6 text-blue-500" />}
          trend="+8.3%"
          trendUp={true}
        />
        <MetricCard
          title="Avg Transaction"
          value={`$${data.metrics.averageTransaction.toFixed(2)}`}
          icon={<FaChartLine className="h-6 w-6 text-purple-500" />}
          trend="+3.7%"
          trendUp={true}
        />
        <MetricCard
          title="Success Rate"
          value={`${data.metrics.successRate.toFixed(1)}%`}
          icon={<FaPercentage className="h-6 w-6 text-yellow-500" />}
          trend="-0.5%"
          trendUp={false}
        />
      </div>

      {/* Revenue Trends Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Revenue Trends
        </h3>
        <div className="h-80">
          <Line
            data={{
              labels: data.trends.map(trend => {
                const date = new Date(trend.date);
                return groupBy === 'day'
                  ? date.toLocaleDateString()
                  : groupBy === 'week'
                  ? `Week of ${date.toLocaleDateString()}`
                  : groupBy === 'month'
                  ? date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                  : date.getFullYear().toString();
              }),
              datasets: [
                {
                  label: 'Revenue',
                  data: data.trends.map(trend => trend.revenue),
                  borderColor: '#0066ff',
                  backgroundColor: 'rgba(0, 102, 255, 0.1)',
                  tension: 0.4,
                  fill: true,
                },
                {
                  label: 'Transactions',
                  data: data.trends.map(trend => trend.transactions),
                  borderColor: '#ffe600',
                  backgroundColor: 'rgba(255, 230, 0, 0.1)',
                  tension: 0.4,
                  yAxisID: 'y1',
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top' as const,
                },
                tooltip: {
                  mode: 'index',
                  intersect: false,
                },
              },
              scales: {
                x: {
                  display: true,
                  title: {
                    display: true,
                    text: 'Date',
                  },
                },
                y: {
                  type: 'linear',
                  display: true,
                  position: 'left',
                  title: {
                    display: true,
                    text: 'Revenue ($)',
                  },
                },
                y1: {
                  type: 'linear',
                  display: true,
                  position: 'right',
                  title: {
                    display: true,
                    text: 'Transactions',
                  },
                  grid: {
                    drawOnChartArea: false,
                  },
                },
              },
              interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false,
              },
            }}
          />
        </div>
      </div>

      {/* Payment Methods & Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Payment Methods
          </h3>
          <div className="space-y-3">
            {data.paymentMethods.map((method, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 capitalize">
                    {method.method.replace('_', ' ')}
                  </p>
                  <p className="text-sm text-gray-500">
                    {method.transactions} transactions
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    ${method.revenue.toFixed(2)}
                  </p>
                  <p className="text-sm text-green-600">
                    {method.successRate.toFixed(1)}% success
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Revenue by Report Type
          </h3>
          <div className="space-y-3">
            {data.revenueBreakdown.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {item.reportType}
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-primary-500 h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="font-medium text-gray-900">
                    ${item.revenue.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {item.percentage.toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Geographic Distribution & Hourly Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Geographic Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <FaGlobe className="mr-2 text-blue-500" />
            Geographic Distribution
          </h3>
          <div className="h-64">
            <Doughnut
              data={{
                labels: data.geographicData.map(geo => geo.country),
                datasets: [
                  {
                    data: data.geographicData.map(geo => geo.revenue),
                    backgroundColor: [
                      '#0066ff',
                      '#ffe600',
                      '#ff6b6b',
                      '#4ecdc4',
                      '#45b7d1',
                      '#96ceb4',
                      '#feca57',
                      '#ff9ff3',
                      '#54a0ff',
                      '#5f27cd',
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff',
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right' as const,
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const geo = data.geographicData[context.dataIndex];
                        return `${geo.country}: $${geo.revenue.toFixed(2)} (${geo.transactions} transactions)`;
                      },
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Hourly Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <FaCalendarAlt className="mr-2 text-purple-500" />
            Hourly Transaction Pattern
          </h3>
          <div className="h-64">
            <Bar
              data={{
                labels: data.hourlyDistribution.map(hour => `${hour.hour}:00`),
                datasets: [
                  {
                    label: 'Transactions',
                    data: data.hourlyDistribution.map(hour => hour.transactions),
                    backgroundColor: 'rgba(0, 102, 255, 0.6)',
                    borderColor: '#0066ff',
                    borderWidth: 1,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const hour = data.hourlyDistribution[context.dataIndex];
                        return `${hour.transactions} transactions ($${hour.revenue.toFixed(2)})`;
                      },
                    },
                  },
                },
                scales: {
                  x: {
                    title: {
                      display: true,
                      text: 'Hour of Day',
                    },
                  },
                  y: {
                    title: {
                      display: true,
                      text: 'Number of Transactions',
                    },
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Top Customers */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Top Customers
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/20">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Transactions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Order
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.topCustomers.map((customer, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {customer.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${customer.totalSpent.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {customer.transactionCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${(customer.totalSpent / customer.transactionCount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Metric Card Component
function MetricCard({
  title,
  value,
  icon,
  trend,
  trendUp,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}) {
  return (
    <div className="bg-white overflow-hidden shadow-md rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0 p-3 bg-gray-100 rounded-full">
            {icon}
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                {title}
              </dt>
              <dd>
                <div className="text-2xl font-semibold text-gray-900">
                  {value}
                </div>
                {trend && (
                  <p className={`text-xs mt-1 ${
                    trendUp
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {trend} from last period
                  </p>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
