'use client';

import { useState, useEffect } from 'react';
import { FaDollarSign, FaSpinner, FaCheckCircle, FaExclamationTriangle, FaChartBar, FaSync } from 'react-icons/fa';

interface ConversionStats {
  totalVinTrx: number;
  totalPayments: number;
  unconvertedVinTrx: number;
  conversionRate: number;
}

export default function PaymentConversionPage() {
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConverting, setIsConverting] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);

  // Fetch conversion statistics
  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/convert-vintrx-to-payments');
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      } else {
        setToast({
          message: 'Failed to fetch conversion statistics',
          type: 'error'
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      setToast({
        message: 'Error fetching conversion statistics',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Convert all VIN transactions to payments
  const convertAllTransactions = async () => {
    try {
      setIsConverting(true);
      const response = await fetch('/api/admin/convert-vintrx-to-payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ convertAll: true }),
      });

      const result = await response.json();

      if (result.success) {
        setToast({
          message: result.message,
          type: result.data.hasErrors ? 'error' : 'success'
        });
        // Refresh stats after conversion
        await fetchStats();
      } else {
        setToast({
          message: result.error || 'Failed to convert transactions',
          type: 'error'
        });
      }
    } catch (error) {
      console.error('Error converting transactions:', error);
      setToast({
        message: 'Error converting transactions',
        type: 'error'
      });
    } finally {
      setIsConverting(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Auto-hide toast after 5 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Payment Conversion Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Convert VIN transaction data to payment records
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={fetchStats}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
          >
            <FaSync className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Stats
          </button>
          <button
            onClick={convertAllTransactions}
            disabled={isConverting || !stats || stats.unconvertedVinTrx === 0}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isConverting ? (
              <>
                <FaSpinner className="animate-spin mr-2" />
                Converting...
              </>
            ) : (
              <>
                <FaDollarSign className="mr-2" />
                Convert All Transactions
              </>
            )}
          </button>
        </div>
      </div>

      {/* Toast notification */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-md p-4 shadow-lg ${
          toast.type === 'success'
            ? 'bg-green-50 border border-green-200'
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {toast.type === 'success' ? (
                <FaCheckCircle className="h-5 w-5 text-green-400" />
              ) : (
                <FaExclamationTriangle className="h-5 w-5 text-red-400" />
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                toast.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {toast.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total VIN Transactions"
            value={stats.totalVinTrx}
            icon={<FaChartBar className="text-blue-500" />}
            color="blue"
          />
          <StatCard
            title="Total Payment Records"
            value={stats.totalPayments}
            icon={<FaDollarSign className="text-green-500" />}
            color="green"
          />
          <StatCard
            title="Unconverted Transactions"
            value={stats.unconvertedVinTrx}
            icon={<FaExclamationTriangle className="text-yellow-500" />}
            color="yellow"
          />
          <StatCard
            title="Conversion Rate"
            value={`${stats.conversionRate}%`}
            icon={<FaCheckCircle className="text-emerald-500" />}
            color="emerald"
          />
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">Failed to load conversion statistics</p>
        </div>
      )}

      {/* Information Panel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          About Payment Conversion
        </h2>
        <div className="prose text-sm text-gray-600">
          <p className="mb-3">
            This tool converts VIN transaction data from the <code>vin_trx</code> table into structured payment records 
            in the <code>payments</code> table. This process:
          </p>
          <ul className="list-disc list-inside space-y-1 mb-3">
            <li>Creates or links existing users based on email addresses</li>
            <li>Creates vehicle reports for each VIN if they don't exist</li>
            <li>Generates payment records with proper transaction IDs</li>
            <li>Maps transaction statuses to payment statuses</li>
            <li>Preserves all original transaction data</li>
          </ul>
          <p className="mb-3">
            <strong>Note:</strong> This process is safe to run multiple times as it checks for existing records 
            and skips duplicates.
          </p>
          {stats && stats.unconvertedVinTrx > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-4">
              <p className="text-yellow-800">
                <strong>{stats.unconvertedVinTrx}</strong> VIN transactions are ready to be converted to payment records.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({
  title,
  value,
  icon,
  color
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow' | 'emerald';
}) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    emerald: 'bg-emerald-50 border-emerald-200'
  };

  return (
    <div className={`bg-white rounded-lg shadow-md border ${colorClasses[color]} p-6`}>
      <div className="flex items-center">
        <div className="flex-shrink-0 p-3 bg-gray-100 rounded-full">
          {icon}
        </div>
        <div className="ml-4">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
