'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FaArrowLeft, FaEdit, FaTrash, FaSpinner, FaExclamationTriangle,
  FaUser, FaEnvelope, FaPhone, FaCarAlt, FaGlobe, FaBox,
  FaDollarSign, FaCalendarAlt, FaCreditCard, FaCheck, FaTimes,
  FaClock, FaFileAlt, FaDownload, FaEye
} from 'react-icons/fa';

interface VinTrxRecord {
  id: number;
  name?: string;
  email?: string;
  user_id?: number;
  phone?: string;
  vin?: string;
  country?: string;
  pack?: string;
  quantity?: number;
  amount?: number;
  payer?: string;
  date?: string;
  status?: string;
  report_status?: string;
}

export default function TransactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [record, setRecord] = useState<VinTrxRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRecord = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`/api/vin-trx/${params.id}`);
      const data = await response.json();

      if (data.success) {
        setRecord(data.data);
      } else {
        setError(data.error || 'Failed to fetch transaction details');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      fetchRecord();
    }
  }, [params.id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this transaction record? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/vin-trx/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/admin/transactions');
      } else {
        setError('Failed to delete transaction record');
      }
    } catch (err) {
      setError('Failed to delete transaction record');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const formatAmount = (amount?: number) => {
    if (!amount) return 'N/A';
    return `$${amount.toFixed(2)}`;
  };

  const getStatusBadge = (status?: string) => {
    const statusClasses = {
      'Complete': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
      'Processing': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      'Failed': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
    };

    const className = statusClasses[status as keyof typeof statusClasses] || 
      'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';

    return (
      <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${className}`}>
        {status || 'Unknown'}
      </span>
    );
  };

  const getReportStatusBadge = (reportStatus?: string) => {
    const statusClasses = {
      'Delivered': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      'Processing': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
      'Failed': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
    };

    const className = statusClasses[reportStatus as keyof typeof statusClasses] || 
      'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';

    return (
      <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${className}`}>
        {reportStatus || 'Unknown'}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <FaSpinner className="animate-spin h-8 w-8 text-primary-500 mr-3" />
        <span className="text-lg text-gray-600 dark:text-gray-300">Loading transaction details...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/transactions"
            className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <FaArrowLeft className="mr-2" />
            Back to Transactions
          </Link>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <FaExclamationTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-300">
                Error Loading Transaction
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-400">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={() => fetchRecord()}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/transactions"
            className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <FaArrowLeft className="mr-2" />
            Back to Transactions
          </Link>
        </div>
        <div className="text-center py-12">
          <FaCarAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Transaction not found</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            The requested transaction record could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/transactions"
            className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <FaArrowLeft className="mr-2" />
            Back to Transactions
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Transaction #{record.id}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              VIN transaction details and information
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Link
            href={`/admin/transactions/${record.id}/edit`}
            className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
          >
            <FaEdit className="mr-2" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center px-4 py-2 border border-red-300 dark:border-red-600 text-sm font-medium rounded-md text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 disabled:opacity-50"
          >
            {isDeleting ? (
              <FaSpinner className="animate-spin mr-2" />
            ) : (
              <FaTrash className="mr-2" />
            )}
            Delete
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
                <FaUser className="mr-2 text-primary-500" />
                Customer Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Name</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.name || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.email || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.phone || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">User ID</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.user_id || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Country</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.country || 'N/A'}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Vehicle Information */}
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
                <FaCarAlt className="mr-2 text-primary-500" />
                Vehicle Information
              </h3>
            </div>
            <div className="px-6 py-4">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">VIN</dt>
                  <dd className="mt-1 text-sm font-mono text-gray-900 dark:text-white">{record.vin || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Report Package</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.pack || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Quantity</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.quantity || 'N/A'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Transaction Summary */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
                <FaDollarSign className="mr-2 text-primary-500" />
                Transaction Summary
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Amount</dt>
                <dd className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{formatAmount(record.amount)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Payment Method</dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white">{record.payer || 'N/A'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Transaction Date</dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white">{formatDate(record.date)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</dt>
                <dd className="mt-1">{getStatusBadge(record.status)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Report Status</dt>
                <dd className="mt-1">{getReportStatusBadge(record.report_status)}</dd>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Quick Actions</h3>
            </div>
            <div className="px-6 py-4 space-y-3">
              <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <FaDownload className="mr-2" />
                Download Report
              </button>
              <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <FaEnvelope className="mr-2" />
                Resend Email
              </button>
              <Link
                href={`/admin/users?email=${record.email}`}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                <FaEye className="mr-2" />
                View Customer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
