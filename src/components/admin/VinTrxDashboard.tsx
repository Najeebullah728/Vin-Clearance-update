'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FaCarAlt, FaDollarSign, FaCheckCircle, FaClock, FaTimes,
  FaChartLine, FaUsers, FaCalendarAlt, FaArrowUp, FaArrowDown,
  FaSpinner, FaExclamationTriangle, FaEye, FaEdit, FaSync
} from 'react-icons/fa';

interface VinTrxStats {
  overview: {
    totalRecords: number;
    totalRevenue: number;
    averageTransaction: number;
    completionRate: string;
  };
  statusBreakdown: {
    Complete: number;
    Pending: number;
    Processing: number;
    Failed: number;
    Other: number;
  };
  reportStatusBreakdown: {
    Delivered: number;
    Processing: number;
    Pending: number;
    Failed: number;
    Other: number;
  };
  timeBasedStats: {
    today: { count: number; revenue: number };
    thisWeek: { count: number; revenue: number };
    thisMonth: { count: number; revenue: number };
  };
  recentTransactions: Array<{
    id: number;
    name?: string;
    email?: string;
    vin?: string;
    amount: number;
    status?: string;
    report_status?: string;
    date?: string;
  }>;
  monthlyTrends: Array<{
    month: string;
    count: number;
    revenue: number;
  }>;
  lastUpdated: string;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  linkTo?: string;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendUp,
  linkTo,
  className = ''
}) => {
  const content = (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={`text-sm flex items-center mt-1 ${
              trendUp ? 'text-green-600' : 'text-red-600'
            }`}>
              {trendUp ? <FaArrowUp className="mr-1" /> : <FaArrowDown className="mr-1" />}
              {trend}
            </p>
          )}
        </div>
        <div className="text-3xl text-gray-400">
          {icon}
        </div>
      </div>
    </div>
  );

  return linkTo ? <Link href={linkTo}>{content}</Link> : content;
};

export default function VinTrxDashboard() {
  const [stats, setStats] = useState<VinTrxStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/admin/vin-trx-stats');
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
        setLastRefresh(new Date());
      } else {
        setError(data.error || 'Failed to fetch statistics');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <FaSpinner className="animate-spin h-8 w-8 text-primary-500 mr-3" />
        <span className="text-lg text-gray-600">Loading VIN transaction data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50/20 border border-red-200 rounded-lg p-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <FaExclamationTriangle className="h-5 w-5 text-red-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Error Loading VIN Transaction Data
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
            <div className="mt-4">
              <button
                onClick={fetchStats}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100/30 hover:bg-red-200/50"
              >
                <FaSync className="mr-2" />
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <FaCarAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No Data Available</h3>
        <p className="text-gray-500 mt-1">
          VIN transaction statistics could not be loaded.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            VIN Transaction Dashboard
          </h2>
          <p className="text-sm text-gray-500">
            Real-time data from your phpMyAdmin database
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-xs text-gray-500">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
          <button
            onClick={fetchStats}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <FaSync className="mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Transactions"
          value={stats.overview.totalRecords.toLocaleString()}
          icon={<FaCarAlt className="text-blue-500" />}
          linkTo="/admin/reports?tab=vin-transactions"
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.overview.totalRevenue.toLocaleString()}`}
          icon={<FaDollarSign className="text-green-500" />}
          linkTo="/admin/reports?tab=vin-transactions&status=Complete"
        />
        <StatCard
          title="Average Transaction"
          value={`$${stats.overview.averageTransaction.toFixed(2)}`}
          icon={<FaChartLine className="text-purple-500" />}
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.overview.completionRate}%`}
          icon={<FaCheckCircle className="text-green-500" />}
        />
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Transaction Status
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaCheckCircle className="text-green-500 mr-2" />
                Complete
              </span>
              <span className="font-medium text-gray-900">
                {stats.statusBreakdown.Complete}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaClock className="text-yellow-500 mr-2" />
                Pending
              </span>
              <span className="font-medium text-gray-900">
                {stats.statusBreakdown.Pending}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaSpinner className="text-blue-500 mr-2" />
                Processing
              </span>
              <span className="font-medium text-gray-900">
                {stats.statusBreakdown.Processing}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaTimes className="text-red-500 mr-2" />
                Failed
              </span>
              <span className="font-medium text-gray-900">
                {stats.statusBreakdown.Failed}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Report Status
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaCheckCircle className="text-green-500 mr-2" />
                Delivered
              </span>
              <span className="font-medium text-gray-900">
                {stats.reportStatusBreakdown.Delivered}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaSpinner className="text-blue-500 mr-2" />
                Processing
              </span>
              <span className="font-medium text-gray-900">
                {stats.reportStatusBreakdown.Processing}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaClock className="text-yellow-500 mr-2" />
                Pending
              </span>
              <span className="font-medium text-gray-900">
                {stats.reportStatusBreakdown.Pending}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center text-sm text-gray-600">
                <FaTimes className="text-red-500 mr-2" />
                Failed
              </span>
              <span className="font-medium text-gray-900">
                {stats.reportStatusBreakdown.Failed}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">
            Recent Transactions
          </h3>
          <Link
            href="/admin/reports?tab=vin-transactions"
            className="text-sm text-primary-600 hover:text-primary-800"
          >
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/20">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  VIN
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats.recentTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{transaction.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {transaction.name || 'N/A'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {transaction.email || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                    {transaction.vin || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      transaction.status === 'Complete' ? 'bg-green-100 text-green-800/20' :
                      transaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-800/20' :
                      transaction.status === 'Processing' ? 'bg-blue-100 text-blue-800/20' :
                      'bg-red-100 text-red-800/20'
                    }`}>
                      {transaction.status || 'Unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Link
                        href={`/admin/transactions/${transaction.id}`}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <FaEye />
                      </Link>
                      <Link
                        href={`/admin/transactions/${transaction.id}/edit`}
                        className="text-gray-600 hover:text-gray-800"
                      >
                        <FaEdit />
                      </Link>
                    </div>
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
