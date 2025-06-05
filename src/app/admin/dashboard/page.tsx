'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FaUsers,
  FaFileAlt,
  FaCreditCard,
  FaChartLine,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaArrowRight,
  FaCalendarAlt,
  FaDollarSign,
  FaCarAlt,
  FaFilter,
  FaDownload,
  FaEye,
  FaEdit,
  FaUserPlus,
  FaFileInvoiceDollar,
  FaClock
} from 'react-icons/fa';
import { AdminStats } from '@/lib/services/adminService';
import PaymentAnalytics from '@/components/admin/PaymentAnalytics';
import VinTrxDashboard from '@/components/admin/VinTrxDashboard';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [activeTab, setActiveTab] = useState<'overview' | 'reports' | 'users' | 'payments' | 'transactions' | 'analytics'>('overview');
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 90 days ago (3 months)
    to: new Date().toISOString().split('T')[0], // today
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/admin/stats');
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard statistics');
        }
        const data = await response.json();

        if (data.success) {
          setStats(data.stats);
        } else {
          throw new Error(data.error || 'Failed to fetch dashboard statistics');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Handle timeframe change
  const handleTimeframeChange = (newTimeframe: 'day' | 'week' | 'month' | 'year') => {
    setTimeframe(newTimeframe);
    // In a real implementation, you would fetch new data based on the timeframe
    console.log(`Changing timeframe to ${newTimeframe}`);
  };

  // Handle tab change
  const handleTabChange = (tab: 'overview' | 'reports' | 'users' | 'payments' | 'transactions' | 'analytics') => {
    setActiveTab(tab);
  };

  // Handle preset date range selection
  const handlePresetDateRange = (preset: string) => {
    const today = new Date();
    let fromDate: Date;

    switch (preset) {
      case 'last7days':
        fromDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'last30days':
        fromDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'last3months':
        fromDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'last6months':
        fromDate = new Date(today.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      case 'lastyear':
        fromDate = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      case 'alltime':
        fromDate = new Date('2024-01-01'); // Start from beginning of 2024
        break;
      default:
        fromDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    setDateRange({
      from: fromDate.toISOString().split('T')[0],
      to: today.toISOString().split('T')[0],
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 bg-white rounded-lg shadow-md p-8">
        <FaSpinner className="animate-spin h-10 w-10 text-primary-500 mb-4" />
        <span className="text-lg text-gray-600">Loading dashboard data...</span>
        <p className="text-sm text-gray-500 mt-2">Please wait while we fetch the latest statistics</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50/20 border border-red-200 rounded-lg shadow-md p-6 my-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <FaExclamationTriangle className="h-6 w-6 text-red-400" aria-hidden="true" />
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-medium text-red-800">
              Error Loading Dashboard
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Use real stats if available, otherwise fall back to mock data for development
  const dashboardData = stats || {
    totalUsers: 120,
    totalReports: 450,
    totalPayments: 380,
    recentUsers: [
      { id: 1, email: 'user1@example.com', firstName: 'John', lastName: 'Doe', createdAt: new Date(Date.now() - 3600000) },
      { id: 2, email: 'user2@example.com', firstName: 'Jane', lastName: 'Smith', createdAt: new Date(Date.now() - 7200000) },
      { id: 3, email: 'user3@example.com', firstName: 'Robert', lastName: 'Johnson', createdAt: new Date(Date.now() - 86400000) }
    ],
    recentPayments: [
      { id: 1, amount: 49.99, status: 'completed', createdAt: new Date(Date.now() - 1800000), user: { email: 'user1@example.com' }, report: { vin: '1HGCM82633A123456' } },
      { id: 2, amount: 29.99, status: 'completed', createdAt: new Date(Date.now() - 3600000), user: { email: 'user2@example.com' }, report: { vin: 'JH4DA9370MS016526' } },
      { id: 3, amount: 79.99, status: 'pending', createdAt: new Date(Date.now() - 7200000), user: { email: 'user3@example.com' }, report: { vin: 'WBADT43483G012549' } }
    ],
    revenueStats: {
      total: 15750.50,
      today: 450.00,
      thisWeek: 2340.75,
      thisMonth: 8750.25,
    },
    reportStats: {
      total: 450,
      pending: 35,
      completed: 405,
      failed: 10,
    },
    vinTrxStats: {
      total: 125,
      completed: 98,
      pending: 15,
      failed: 12,
      totalRevenue: 4250.75,
      recentTransactions: [
        { id: 1, name: 'John Doe', email: 'john@example.com', vin: '1HGCM82633A123456', amount: 29.99, status: 'Complete', date: new Date(Date.now() - 1800000) },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', vin: 'JH4DA9370MS016526', amount: 49.99, status: 'Complete', date: new Date(Date.now() - 3600000) },
        { id: 3, name: 'Bob Johnson', email: 'bob@example.com', vin: 'WBADT43483G012549', amount: 79.99, status: 'Pending', date: new Date(Date.now() - 7200000) }
      ],
    },
  };

  // Dashboard tabs
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverviewTab();
      case 'reports':
        return renderReportsTab();
      case 'users':
        return renderUsersTab();
      case 'payments':
        return renderPaymentsTab();
      case 'transactions':
        return renderTransactionsTab();
      case 'analytics':
        return renderAnalyticsTab();
      default:
        return renderOverviewTab();
    }
  };

  // Overview tab content
  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={dashboardData.totalUsers}
          icon={<FaUsers className="h-6 w-6 text-blue-500" />}
          linkTo="/admin/users"
          trend="+12% from last month"
          trendUp={true}
        />
        <StatCard
          title="Total Reports"
          value={dashboardData.totalReports}
          icon={<FaFileAlt className="h-6 w-6 text-green-500" />}
          linkTo="/admin/reports"
          trend="+8% from last month"
          trendUp={true}
        />
        <StatCard
          title="Total Payments"
          value={dashboardData.totalPayments}
          icon={<FaCreditCard className="h-6 w-6 text-purple-500" />}
          linkTo="/admin/payments"
          trend="+15% from last month"
          trendUp={true}
        />
        <StatCard
          title="Total Revenue"
          value={`$${dashboardData.revenueStats.total.toFixed(2)}`}
          icon={<FaChartLine className="h-6 w-6 text-yellow-500" />}
          linkTo="/admin/statistics"
          trend="+10% from last month"
          trendUp={true}
        />
      </div>

      {/* Timeframe selector */}
      <div className="bg-white rounded-lg shadow-md p-4 flex justify-end space-x-2">
        <button
          onClick={() => handleTimeframeChange('day')}
          className={`px-3 py-1 rounded-md text-sm font-medium ${
            timeframe === 'day'
              ? 'bg-primary-100/30 text-primary-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Day
        </button>
        <button
          onClick={() => handleTimeframeChange('week')}
          className={`px-3 py-1 rounded-md text-sm font-medium ${
            timeframe === 'week'
              ? 'bg-primary-100/30 text-primary-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Week
        </button>
        <button
          onClick={() => handleTimeframeChange('month')}
          className={`px-3 py-1 rounded-md text-sm font-medium ${
            timeframe === 'month'
              ? 'bg-primary-100/30 text-primary-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Month
        </button>
        <button
          onClick={() => handleTimeframeChange('year')}
          className={`px-3 py-1 rounded-md text-sm font-medium ${
            timeframe === 'year'
              ? 'bg-primary-100/30 text-primary-600'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Year
        </button>
      </div>

      {/* Revenue Stats */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaDollarSign className="mr-2 text-green-500" />
            Revenue Overview
          </h3>
          <button className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
            <FaDownload className="mr-1" /> Export
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <RevenueStatItem
            title="Today"
            value={`$${dashboardData.revenueStats.today.toFixed(2)}`}
            icon={<FaCalendarAlt className="text-blue-500" />}
            change="+5.2%"
            isPositive={true}
          />
          <RevenueStatItem
            title="This Week"
            value={`$${dashboardData.revenueStats.thisWeek.toFixed(2)}`}
            icon={<FaCalendarAlt className="text-indigo-500" />}
            change="+12.5%"
            isPositive={true}
          />
          <RevenueStatItem
            title="This Month"
            value={`$${dashboardData.revenueStats.thisMonth.toFixed(2)}`}
            icon={<FaCalendarAlt className="text-purple-500" />}
            change="+8.3%"
            isPositive={true}
          />
        </div>

        {/* Chart placeholder */}
        <div className="p-4 h-64 bg-gray-50/20 flex items-center justify-center">
          <div className="text-center">
            <FaChartLine className="h-10 w-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">Revenue chart visualization would appear here</p>
            <p className="text-sm text-gray-400">Showing data for {timeframe}</p>
          </div>
        </div>
      </div>

      {/* Report Status */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaCarAlt className="mr-2 text-blue-500" />
            Report Status
          </h3>
          <Link href="/admin/reports" className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
            View All <FaArrowRight className="ml-1" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <ReportStatusItem
            title="Pending"
            value={dashboardData.reportStats.pending}
            total={dashboardData.reportStats.total}
            icon={<FaSpinner className="text-yellow-500" />}
            color="yellow"
          />
          <ReportStatusItem
            title="Completed"
            value={dashboardData.reportStats.completed}
            total={dashboardData.reportStats.total}
            icon={<FaCheckCircle className="text-green-500" />}
            color="green"
          />
          <ReportStatusItem
            title="Delivered"
            value={dashboardData.reportStats.delivered || 0}
            total={dashboardData.reportStats.total}
            icon={<FaCheckCircle className="text-emerald-600" />}
            color="green"
          />
          <ReportStatusItem
            title="Failed"
            value={dashboardData.reportStats.failed}
            total={dashboardData.reportStats.total}
            icon={<FaTimesCircle className="text-red-500" />}
            color="red"
          />
        </div>
      </div>
    </div>
  );

  // Reports tab content
  const renderReportsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaFileAlt className="mr-2 text-green-500" />
            Recent Reports
          </h3>
          <div className="flex space-x-2">
            <button className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
              <FaFilter className="mr-1" /> Filter
            </button>
            <Link href="/admin/reports" className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
              View All <FaArrowRight className="ml-1" />
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/20">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">VIN</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dashboardData.recentPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{payment.report?.vin || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.user?.email || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      payment.status === 'completed' ? 'bg-green-100 text-green-800/20' :
                      'bg-yellow-100 text-yellow-800/20'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {typeof payment.createdAt === 'string'
                      ? new Date(payment.createdAt).toLocaleDateString()
                      : payment.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button className="text-primary-600 hover:text-primary-800">
                        <FaEye />
                      </button>
                      <button className="text-gray-600 hover:text-gray-800">
                        <FaDownload />
                      </button>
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

  // Users tab content
  const renderUsersTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaUsers className="mr-2 text-blue-500" />
            Recent Users
          </h3>
          <div className="flex space-x-2">
            <button className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
              <FaUserPlus className="mr-1" /> Add User
            </button>
            <Link href="/admin/users" className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
              View All <FaArrowRight className="ml-1" />
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/20">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dashboardData.recentUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500 font-medium">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {typeof user.createdAt === 'string'
                      ? new Date(user.createdAt).toLocaleDateString()
                      : user.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button className="text-primary-600 hover:text-primary-800">
                        <FaEye />
                      </button>
                      <button className="text-gray-600 hover:text-gray-800">
                        <FaEdit />
                      </button>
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

  // Payments tab content
  const renderPaymentsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaCreditCard className="mr-2 text-purple-500" />
            Recent Payments
          </h3>
          <div className="flex space-x-2">
            <button className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
              <FaFileInvoiceDollar className="mr-1" /> Export
            </button>
            <Link href="/admin/payments" className="text-sm text-primary-600 hover:text-primary-800 flex items-center">
              View All <FaArrowRight className="ml-1" />
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/20">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dashboardData.recentPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{payment.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.user?.email || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${payment.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      payment.status === 'completed' ? 'bg-green-100 text-green-800/20' :
                      'bg-yellow-100 text-yellow-800/20'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {typeof payment.createdAt === 'string'
                      ? new Date(payment.createdAt).toLocaleDateString()
                      : payment.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button className="text-primary-600 hover:text-primary-800">
                        <FaEye />
                      </button>
                      <button className="text-gray-600 hover:text-gray-800">
                        <FaDownload />
                      </button>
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

  // VIN Transactions tab content
  const renderTransactionsTab = () => (
    <VinTrxDashboard />
  );

  // Analytics tab content
  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* Date Range Selector */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">
            Payment Analytics
          </h3>

          {/* Preset Date Range Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handlePresetDateRange('last7days')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition-colors"
            >
              Last 7 Days
            </button>
            <button
              onClick={() => handlePresetDateRange('last30days')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition-colors"
            >
              Last 30 Days
            </button>
            <button
              onClick={() => handlePresetDateRange('last3months')}
              className="px-3 py-1 text-sm bg-primary-100 hover:bg-primary-200 rounded-md text-primary-700 transition-colors"
            >
              Last 3 Months
            </button>
            <button
              onClick={() => handlePresetDateRange('last6months')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition-colors"
            >
              Last 6 Months
            </button>
            <button
              onClick={() => handlePresetDateRange('lastyear')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition-colors"
            >
              Last Year
            </button>
            <button
              onClick={() => handlePresetDateRange('alltime')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition-colors"
            >
              All Time
            </button>
          </div>

          {/* Custom Date Range and Grouping */}
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">
                From:
              </label>
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-white text-gray-900"
              />
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">
                To:
              </label>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-white text-gray-900"
              />
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">
                Group by:
              </label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as 'day' | 'week' | 'month' | 'year')}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-white text-gray-900"
              >
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
                <option value="year">Yearly</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Analytics Component */}
      <PaymentAnalytics
        dateFrom={dateRange.from}
        dateTo={dateRange.to}
        groupBy={timeframe}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Dashboard Tabs */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => handleTabChange('overview')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => handleTabChange('reports')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'reports'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Reports
            </button>
            <button
              onClick={() => handleTabChange('users')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Users
            </button>
            <button
              onClick={() => handleTabChange('payments')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'payments'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Payments
            </button>
            <button
              onClick={() => handleTabChange('transactions')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'transactions'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              VIN Transactions
            </button>
            <button
              onClick={() => handleTabChange('analytics')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 'analytics'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Analytics
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
}

// Stat Card Component
function StatCard({
  title,
  value,
  icon,
  linkTo,
  trend,
  trendUp
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  linkTo: string;
  trend?: string;
  trendUp?: boolean;
}) {
  return (
    <div className="bg-white overflow-hidden shadow-md rounded-lg hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0 p-3 bg-gray-100 rounded-full">{icon}</div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd>
                <div className="text-2xl font-semibold text-gray-900">{value}</div>
                {trend && (
                  <p className={`text-xs mt-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
                    {trend}
                  </p>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
      <div className="bg-gray-50 px-5 py-3">
        <div className="text-sm">
          <Link href={linkTo} className="font-medium text-primary-600 hover:text-primary-500 flex items-center">
            View details
            <FaArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// Revenue Stat Item Component
function RevenueStatItem({
  title,
  value,
  icon,
  change,
  isPositive
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  change?: string;
  isPositive?: boolean;
}) {
  return (
    <div className="px-4 py-5 sm:p-6">
      <div className="flex items-center">
        <div className="flex-shrink-0">{icon}</div>
        <div className="ml-3">
          <h4 className="text-base font-medium text-gray-500">{title}</h4>
          <div className="flex items-baseline">
            <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
            {change && (
              <p className={`ml-2 text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {change}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Report Status Item Component
function ReportStatusItem({
  title,
  value,
  total,
  icon,
  color
}: {
  title: string;
  value: number;
  total: number;
  icon: React.ReactNode;
  color: 'green' | 'yellow' | 'red'
}) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

  const getColorClass = () => {
    switch (color) {
      case 'green': return 'bg-green-500';
      case 'yellow': return 'bg-yellow-500';
      case 'red': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="px-4 py-5 sm:p-6">
      <div className="flex items-center">
        <div className="flex-shrink-0">{icon}</div>
        <div className="ml-3 w-full">
          <div className="flex justify-between items-center">
            <h4 className="text-base font-medium text-gray-500">{title}</h4>
            <span className="text-sm font-medium text-gray-500">{percentage}%</span>
          </div>
          <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2.5">
            <div className={`h-2.5 rounded-full ${getColorClass()}`} style={{ width: `${percentage}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
