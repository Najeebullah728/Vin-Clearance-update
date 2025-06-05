'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FaSpinner, FaExclamationTriangle, FaFilter, FaSearch, FaDownload,
  FaEye, FaEdit, FaTrash, FaPlus, FaCheck, FaTimes, FaClock,
  FaEllipsisV, FaSort, FaSortUp, FaSortDown, FaCarAlt, FaDollarSign,
  FaCalendarAlt, FaUser, FaEnvelope, FaPhone, FaGlobe, FaBox,
  FaCreditCard, FaFileExport, FaSync, FaDatabase
} from 'react-icons/fa';

interface VinTrxRecord {
  id: number;
  name?: string | null;
  email?: string | null;
  user_id?: number | null;
  phone?: string | null;
  vin?: string | null;
  country?: string | null;
  pack?: string | null;
  quantity?: number | null;
  amount?: number | string | null;
  payer?: string | null;
  date?: string | null;
  status?: string | null;
  report_status?: string | null;
}

interface VinTrxResponse {
  success: boolean;
  data: VinTrxRecord[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  filters: any;
  error?: string;
}

interface FilterState {
  page: number;
  limit: number;
  search: string;
  email: string;
  phone: string;
  vin: string;
  status: string;
  report_status: string;
  payer: string;
  country: string;
  pack: string;
  date_from: string;
  date_to: string;
  amount_min: string;
  amount_max: string;
  sort_by: string;
  sort_order: 'asc' | 'desc';
}

export default function TransactionsPage() {
  const [records, setRecords] = useState<VinTrxRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRecords, setSelectedRecords] = useState<number[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<number | null>(null);

  // Add error boundary-like behavior
  const [hasError, setHasError] = useState(false);



  const [filters, setFilters] = useState<FilterState>({
    page: 1,
    limit: 10,
    search: '',
    email: '',
    phone: '',
    vin: '',
    status: '',
    report_status: '',
    payer: '',
    country: '',
    pack: '',
    date_from: '',
    date_to: '',
    amount_min: '',
    amount_max: '',
    sort_by: 'id',
    sort_order: 'desc',
  });

  // Database connection test function
  const testDatabaseConnection = async () => {
    setIsTestingConnection(true);
    try {
      const response = await fetch('/api/db-test');
      const data = await response.json();

      if (data.status === 'success') {
        setToast({ message: 'Database connection successful!', type: 'success' });
        setError(null);
        // Retry fetching data
        fetchRecords();
      } else {
        setToast({ message: 'Database connection failed. Please check XAMPP MySQL service.', type: 'error' });
      }
    } catch (err) {
      setToast({ message: 'Failed to test database connection.', type: 'error' });
    } finally {
      setIsTestingConnection(false);
      setTimeout(() => setToast(null), 5000);
    }
  };



  const fetchRecords = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build query string
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value.toString());
        }
      });

      const url = `/api/vin-trx?${queryParams.toString()}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: VinTrxResponse = await response.json();


      if (data.success) {
        // Validate and clean the data
        const validRecords = Array.isArray(data.data)
          ? data.data.filter(record => record && typeof record.id !== 'undefined')
          : [];

        setRecords(validRecords);
        setPagination(data.pagination || {
          currentPage: 1,
          totalPages: 0,
          totalCount: 0,
          limit: 10,
          hasNextPage: false,
          hasPrevPage: false,
        });
      } else {

        setError(data.error || 'Failed to fetch records');
      }
    } catch (err) {


      let errorMessage = 'Failed to load transactions.';

      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = 'Request timed out. Please try again.';
        } else if (err.message.includes('Failed to fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (err.message.includes('HTTP 503')) {
          errorMessage = 'Database connection failed. Please ensure MySQL server is running.';
        } else {
          errorMessage = `Error: ${err.message}`;
        }
      }


      setError(errorMessage);
      setRecords([]);
      setPagination({
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
        limit: 10,
        hasNextPage: false,
        hasPrevPage: false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    try {
      fetchRecords();
    } catch (err) {

      setError('Failed to initialize page');
      setHasError(true);
    }
  }, [filters.page, filters.limit, filters.search, filters.email, filters.phone, filters.vin, filters.status, filters.report_status, filters.payer, filters.country, filters.pack, filters.date_from, filters.date_to, filters.amount_min, filters.amount_max, filters.sort_by, filters.sort_order]); // eslint-disable-line react-hooks/exhaustive-deps

  // Error boundary effect
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {

      setHasError(true);
      setError('An unexpected error occurred');
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  const handleFilterChange = (key: keyof FilterState, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : value, // Reset to page 1 when changing filters
    }));
  };

  const handleSort = (field: string) => {
    const newOrder = filters.sort_by === field && filters.sort_order === 'asc' ? 'desc' : 'asc';
    setFilters(prev => ({
      ...prev,
      sort_by: field,
      sort_order: newOrder,
    }));
  };

  const getSortIcon = (field: string) => {
    if (filters.sort_by !== field) {
      return <FaSort className="ml-1 h-3 w-3 text-gray-400" />;
    }
    return filters.sort_order === 'asc'
      ? <FaSortUp className="ml-1 h-3 w-3 text-primary-500" />
      : <FaSortDown className="ml-1 h-3 w-3 text-primary-500" />;
  };

  const handleSelectRecord = (id: number) => {
    setSelectedRecords(prev =>
      prev.includes(id)
        ? prev.filter(recordId => recordId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedRecords.length === records.length) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords(records.map(record => record.id));
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);

      // Build query string for export (without pagination)
      const exportParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '' && key !== 'page' && key !== 'limit') {
          exportParams.append(key, value.toString());
        }
      });
      exportParams.append('limit', '10000'); // Large limit for export

      const response = await fetch(`/api/vin-trx?${exportParams.toString()}`);
      const data: VinTrxResponse = await response.json();

      if (data.success) {
        // Convert to CSV
        const headers = [
          'ID', 'Name', 'Email', 'User ID', 'Phone', 'VIN', 'Country',
          'Pack', 'Quantity', 'Amount', 'Payer', 'Date', 'Status', 'Report Status'
        ];

        const csvRows = [
          headers.join(','),
          ...data.data.map(record => [
            record.id,
            record.name || '',
            record.email || '',
            record.user_id || '',
            record.phone || '',
            record.vin || '',
            record.country || '',
            record.pack || '',
            record.quantity || '',
            record.amount ? (typeof record.amount === 'string' ? parseFloat(record.amount) : record.amount) : '',
            record.payer || '',
            record.date ? new Date(record.date).toLocaleDateString() : '',
            record.status || '',
            record.report_status || '',
          ].map(field => `"${field}"`).join(','))
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vin_transactions_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);

        setToast({ message: 'Export completed successfully', type: 'success' });
      } else {
        setToast({ message: 'Export failed', type: 'error' });
      }
    } catch (err) {
      setToast({ message: 'Export failed', type: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteRecord = async (id: number) => {
    if (!confirm('Are you sure you want to delete this transaction record?')) {
      return;
    }

    try {
      const response = await fetch(`/api/vin-trx/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setToast({ message: 'Record deleted successfully', type: 'success' });
        fetchRecords(); // Refresh the list
      } else {
        setToast({ message: 'Failed to delete record', type: 'error' });
      }
    } catch (err) {
      setToast({ message: 'Failed to delete record', type: 'error' });
    }
  };

  // Function to update report status specifically
  const updateReportStatus = async (recordId: number, newReportStatus: string, e?: React.MouseEvent) => {
    // Stop event propagation to prevent dropdown from closing immediately
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Prevent multiple updates at once
    if (isUpdatingStatus !== null) return;

    setIsUpdatingStatus(recordId);
    setToast(null);
    setOpenDropdown(null);

    try {
      const response = await fetch(`/api/vin-trx/${recordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ report_status: newReportStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to update report status to ${newReportStatus}`);
      }

      // Update the record in the local state
      setRecords(records.map(record =>
        record.id === recordId ? { ...record, report_status: newReportStatus } : record
      ));

      // Show success toast
      setToast({
        message: `Report status updated to ${newReportStatus}`,
        type: 'success'
      });

    } catch (err) {
      console.error('Error updating report status:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to update report status',
        type: 'error'
      });
    } finally {
      setIsUpdatingStatus(null);
    }
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      search: '',
      email: '',
      phone: '',
      vin: '',
      status: '',
      report_status: '',
      payer: '',
      country: '',
      pack: '',
      date_from: '',
      date_to: '',
      amount_min: '',
      amount_max: '',
      sort_by: 'id',
      sort_order: 'desc',
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatAmount = (amount?: number | string | null) => {
    if (amount === null || amount === undefined || amount === '') return 'N/A';

    let numAmount: number;
    if (typeof amount === 'string') {
      numAmount = parseFloat(amount);
    } else if (typeof amount === 'number') {
      numAmount = amount;
    } else {
      return 'N/A';
    }

    if (isNaN(numAmount) || !isFinite(numAmount)) return 'N/A';
    return `$${numAmount.toFixed(2)}`;
  };

  const getStatusBadge = (status?: string) => {
    const statusClasses = {
      'Complete': 'bg-green-100 text-green-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Processing': 'bg-blue-100 text-blue-800',
      'Failed': 'bg-red-100 text-red-800',
    };

    const className = statusClasses[status as keyof typeof statusClasses] ||
      'bg-gray-100 text-gray-800';

    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${className}`}>
        {status || 'Unknown'}
      </span>
    );
  };

  const getReportStatusBadge = (reportStatus?: string) => {
    const statusClasses = {
      'Delivered': 'bg-green-100 text-green-800',
      'Processing': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Failed': 'bg-red-100 text-red-800',
    };

    const className = statusClasses[reportStatus as keyof typeof statusClasses] ||
      'bg-gray-100 text-gray-800';

    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${className}`}>
        {reportStatus || 'Unknown'}
      </span>
    );
  };

  // Auto-hide toast after 5 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close dropdown when clicking outside
      if (openDropdown !== null) {
        // Check if the click target is a dropdown button or menu item
        const target = event.target as HTMLElement;
        if (!target.closest('.dropdown-container') && !target.closest('.dropdown-menu')) {
          setOpenDropdown(null);
        }
      }
    };

    const handleScroll = (event: Event) => {
      // Don't close dropdown on scroll if the scroll is within the dropdown menu
      const target = event.target as HTMLElement;
      if (target.closest('.dropdown-menu')) {
        return;
      }
      // Only close if scrolling outside the dropdown
      if (openDropdown !== null && !target.closest('.dropdown-container')) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, [openDropdown]);

  // If there's a critical error, show error page
  if (hasError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
          <div className="flex items-center mb-4">
            <FaExclamationTriangle className="h-8 w-8 text-red-500 mr-3" />
            <h1 className="text-xl font-semibold text-gray-900">Something went wrong</h1>
          </div>
          <p className="text-gray-600 mb-4">
            We encountered an error while loading the transactions page.
          </p>
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setHasError(false);
                setError(null);
                window.location.reload();
              }}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
            >
              Refresh Page
            </button>
            <button
              onClick={() => {
                setHasError(false);
                setError(null);
                fetchRecords();
              }}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
          toast.type === 'success'
            ? 'bg-green-50 border border-green-200'
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {toast.type === 'success' ? (
                <FaCheck className="h-5 w-5 text-green-400" />
              ) : (
                <FaExclamationTriangle className="h-5 w-5 text-red-400" />
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                toast.type === 'success'
                  ? 'text-green-800'
                  : 'text-red-800'
              }`}>
                {toast.message}
              </p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setToast(null)}
                className={`inline-flex rounded-md p-1.5 ${
                  toast.type === 'success'
                    ? 'text-green-500 hover:bg-green-100'
                    : 'text-red-500 hover:bg-red-100'
                }`}
              >
                <FaTimes className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
            <FaCarAlt className="mr-3 text-primary-500" />
            VIN Transaction Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor all VIN transaction records and report statuses
          </p>
          <div className="mt-2 flex items-center space-x-4 text-xs text-gray-600">
            <span className="flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
              Delivered
            </span>
            <span className="flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-1"></span>
              Processing
            </span>
            <span className="flex items-center">
              <span className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></span>
              Pending
            </span>
            <span className="flex items-center">
              <span className="w-2 h-2 bg-red-500 rounded-full mr-1"></span>
              Failed
            </span>
          </div>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {isExporting ? (
              <FaSpinner className="animate-spin mr-2" />
            ) : (
              <FaFileExport className="mr-2" />
            )}
            Export CSV
          </button>
          <button
            onClick={() => fetchRecords()}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <FaSync className="mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden min-h-[600px]">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <FaFilter className="mr-2" />
                Filters
              </button>
              {(filters.search || filters.email || filters.phone || filters.vin || filters.status) && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary-600 hover:text-primary-800"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Quick Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search transactions..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="text"
                  value={filters.email}
                  onChange={(e) => handleFilterChange('email', e.target.value)}
                  placeholder="Filter by email..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={filters.phone}
                  onChange={(e) => handleFilterChange('phone', e.target.value)}
                  placeholder="Filter by phone..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  VIN
                </label>
                <input
                  type="text"
                  value={filters.vin}
                  onChange={(e) => handleFilterChange('vin', e.target.value)}
                  placeholder="Filter by VIN..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Statuses</option>
                  <option value="Complete">Complete</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Report Status
                </label>
                <select
                  value={filters.report_status}
                  onChange={(e) => handleFilterChange('report_status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Report Statuses</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Processing">Processing</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date From
                </label>
                <input
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => handleFilterChange('date_from', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date To
                </label>
                <input
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => handleFilterChange('date_to', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Amount
                </label>
                <input
                  type="number"
                  value={filters.amount_min}
                  onChange={(e) => handleFilterChange('amount_min', e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Amount
                </label>
                <input
                  type="number"
                  value={filters.amount_max}
                  onChange={(e) => handleFilterChange('amount_max', e.target.value)}
                  placeholder="999.99"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Results Summary */}
        {pagination && !isLoading && (
          <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-700">
                Showing {((pagination.currentPage - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.currentPage * pagination.limit, pagination.totalCount)} of{' '}
                {pagination.totalCount} transactions
              </div>
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-700">Show:</label>
                <select
                  value={filters.limit}
                  onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                  className="px-2 py-1 border border-gray-300 rounded text-sm bg-white text-gray-900"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <FaSpinner className="animate-spin h-8 w-8 text-primary-500 mr-3" />
            <span className="text-lg text-gray-600">Loading transactions...</span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="p-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <FaExclamationTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3 flex-grow">
                  <h3 className="text-sm font-medium text-red-800">
                    Error Loading Transactions
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                    {(error.includes('Database connection failed') || error.includes('Failed to load') || error.includes('Network error')) && (
                      <div className="mt-3 text-xs text-red-600">
                        <p><strong>Common solutions:</strong></p>
                        <ul className="list-disc list-inside mt-1 space-y-1">
                          <li>Start XAMPP/WAMP and ensure MySQL is running</li>
                          <li>Check if MySQL service is running in Windows Services</li>
                          <li>Verify MySQL is accessible on localhost:3306</li>
                          <li>Ensure the development server is running on http://localhost:3000</li>
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex space-x-3">
                    <button
                      onClick={() => fetchRecords()}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
                    >
                      <FaSync className="mr-2" />
                      Try Again
                    </button>
                    {(error.includes('Database connection failed') || error.includes('Failed to load') || error.includes('Network error')) && (
                      <button
                        onClick={testDatabaseConnection}
                        disabled={isTestingConnection}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isTestingConnection ? (
                          <>
                            <FaSpinner className="animate-spin -ml-1 mr-2 h-4 w-4" />
                            Testing Connection...
                          </>
                        ) : (
                          <>
                            <FaDatabase className="-ml-1 mr-2 h-4 w-4" />
                            Test Database Connection
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        {!isLoading && !error && records && (
          <div className="overflow-x-auto min-h-[500px]">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedRecords.length === records.length && records.length > 0}
                      onChange={handleSelectAll}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('id')}
                  >
                    <div className="flex items-center">
                      ID {getSortIcon('id')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center">
                      Customer {getSortIcon('name')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('phone')}
                  >
                    <div className="flex items-center">
                      Phone {getSortIcon('phone')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('vin')}
                  >
                    <div className="flex items-center">
                      VIN {getSortIcon('vin')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('amount')}
                  >
                    <div className="flex items-center">
                      Amount {getSortIcon('amount')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center">
                      Status {getSortIcon('status')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('report_status')}
                  >
                    <div className="flex items-center">
                      Report Status {getSortIcon('report_status')}
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center">
                      Date {getSortIcon('date')}
                    </div>
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {records && Array.isArray(records) && records.length > 0 ? (
                  records.map((record) => {
                    if (!record || typeof record.id === 'undefined') {
                      console.warn('Invalid record found:', record);
                      return null;
                    }
                    return (
                    <tr key={record.id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-6 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedRecords.includes(record.id)}
                          onChange={() => handleSelectRecord(record.id)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{record.id}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                            <FaUser className="h-4 w-4 text-gray-500" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {record.name || 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {record.email || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <FaPhone className="h-4 w-4 text-blue-500" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {record.phone || 'N/A'}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {record.country || 'Unknown'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap">
                        <div className="text-sm font-mono text-gray-900">
                          {record.vin || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {record.pack || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatAmount(record.amount)}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap">
                        {getStatusBadge(record.status)}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {getReportStatusBadge(record.report_status)}
                          {isUpdatingStatus === record.id && (
                            <FaSpinner className="h-3 w-3 text-blue-500 animate-spin" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(record.date)}
                      </td>
                      <td className="px-6 py-6 whitespace-nowrap text-right text-sm font-medium">
                        <div className="relative inline-block text-left dropdown-container">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOpenDropdown(openDropdown === record.id ? null : record.id);
                            }}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-150 ease-in-out shadow-sm"
                          >
                            <span className="mr-2">Actions</span>
                            <FaEllipsisV className="h-4 w-4" />
                          </button>
                          {openDropdown === record.id && (
                            <div className="dropdown-menu origin-top-right absolute right-0 mt-2 w-64 rounded-lg shadow-xl bg-white ring-1 ring-black ring-opacity-5 z-50 max-h-80 overflow-y-auto transform transition-all duration-200 ease-out">
                              <div className="py-2">
                                <Link
                                  href={`/admin/transactions/${record.id}`}
                                  className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 ease-in-out"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <FaEye className="mr-3 h-4 w-4 text-blue-500" />
                                  View Transaction Details
                                </Link>
                                <Link
                                  href={`/admin/transactions/${record.id}/edit`}
                                  className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors duration-150 ease-in-out"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <FaEdit className="mr-3 h-4 w-4 text-indigo-500" />
                                  Edit Transaction
                                </Link>

                                {/* Report Status Management Section */}
                                <div className="border-t border-gray-100 my-1"></div>
                                <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Report Status
                                </div>

                                <button
                                  onClick={(e) => updateReportStatus(record.id, 'Pending', e)}
                                  disabled={record.report_status === 'Pending' || isUpdatingStatus === record.id}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    record.report_status === 'Pending'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                >
                                  <FaClock className="mr-3 h-4 w-4 text-yellow-500" />
                                  Mark as Pending
                                </button>

                                <button
                                  onClick={(e) => updateReportStatus(record.id, 'Processing', e)}
                                  disabled={record.report_status === 'Processing' || isUpdatingStatus === record.id}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    record.report_status === 'Processing'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                >
                                  <FaSpinner className="mr-3 h-4 w-4 text-blue-500" />
                                  Mark as Processing
                                </button>

                                <button
                                  onClick={(e) => updateReportStatus(record.id, 'Delivered', e)}
                                  disabled={record.report_status === 'Delivered' || isUpdatingStatus === record.id}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    record.report_status === 'Delivered'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                >
                                  <FaCheck className="mr-3 h-4 w-4 text-green-500" />
                                  Mark as Delivered
                                </button>

                                <button
                                  onClick={(e) => updateReportStatus(record.id, 'Failed', e)}
                                  disabled={record.report_status === 'Failed' || isUpdatingStatus === record.id}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    record.report_status === 'Failed'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                >
                                  <FaTimes className="mr-3 h-4 w-4 text-red-500" />
                                  Mark as Failed
                                </button>

                                {/* Separator and Delete */}
                                <div className="border-t border-gray-100 my-1"></div>
                                <button
                                  onClick={() => {
                                    setOpenDropdown(null);
                                    handleDeleteRecord(record.id);
                                  }}
                                  className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                                >
                                  <FaTrash className="mr-3 h-4 w-4" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <FaCarAlt className="h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">No transactions found</h3>
                        <p className="text-gray-500 mt-1">
                          {filters.search || filters.email || filters.phone || filters.vin || filters.status
                            ? 'Try adjusting your search criteria'
                            : 'No VIN transactions have been recorded yet'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && !isLoading && !error && (
        <div className="bg-white px-6 py-4 border-t border-gray-200 rounded-b-lg">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="text-sm text-gray-700">
              Page {pagination.currentPage} of {pagination.totalPages}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleFilterChange('page', 1)}
                disabled={pagination.currentPage === 1}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                First
              </button>
              <button
                onClick={() => handleFilterChange('page', pagination.currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.currentPage >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handleFilterChange('page', pageNum)}
                      className={`px-3 py-2 border rounded-md text-sm font-medium ${
                        pageNum === pagination.currentPage
                          ? 'border-primary-500 bg-primary-50 text-primary-600'
                          : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handleFilterChange('page', pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
              <button
                onClick={() => handleFilterChange('page', pagination.totalPages)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Last
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Records Actions */}
      {selectedRecords.length > 0 && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white shadow-lg rounded-lg border border-gray-200 px-6 py-4 z-50">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">
              {selectedRecords.length} selected
            </span>
            <div className="flex space-x-2">
              <div className="relative">
                <select
                  onChange={(e) => {
                    if (e.target.value && selectedRecords.length > 0) {
                      if (confirm(`Update report status to "${e.target.value}" for ${selectedRecords.length} selected records?`)) {
                        // Bulk update report status for selected records
                        selectedRecords.forEach(recordId => {
                          updateReportStatus(recordId, e.target.value);
                        });
                        setSelectedRecords([]);
                      }
                      e.target.value = ''; // Reset select
                    }
                  }}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Update Report Status</option>
                  <option value="Pending">Mark as Pending</option>
                  <option value="Processing">Mark as Processing</option>
                  <option value="Delivered">Mark as Delivered</option>
                  <option value="Failed">Mark as Failed</option>
                </select>
              </div>
              <button
                onClick={() => {
                  // Bulk export selected records
                  console.log('Export selected:', selectedRecords);
                }}
                className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <FaDownload className="mr-2 h-4 w-4" />
                Export
              </button>
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${selectedRecords.length} selected records?`)) {
                    // Bulk delete logic would go here
                    console.log('Delete selected:', selectedRecords);
                  }
                }}
                className="inline-flex items-center px-3 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100"
              >
                <FaTrash className="mr-2 h-4 w-4" />
                Delete
              </button>
              <button
                onClick={() => setSelectedRecords([])}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {openDropdown && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setOpenDropdown(null)}
        />
      )}
    </div>
  );
}
