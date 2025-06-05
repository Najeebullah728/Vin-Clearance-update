'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDebounce, useDebouncedCallback } from '@/hooks/useDebounce';
import { TableSkeleton, FilterSkeleton, PaginationSkeleton } from '@/components/ui/LoadingSkeleton';
import Link from 'next/link';
import {
  FaSpinner, FaExclamationTriangle, FaFilter, FaSearch,
  FaEye, FaPlus, FaCheck, FaTimes, FaClock, FaExclamation, FaEllipsisV, FaSort, FaSortUp, FaSortDown,
  FaCarAlt, FaFileAlt, FaDollarSign, FaEdit, FaTrash, FaDownload, FaDatabase, FaCheckCircle
} from 'react-icons/fa';

interface User {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  country: string | null;
}

interface ReportType {
  id: number;
  name: string;
  code: string;
  price: number;
  currency: string;
}

interface Report {
  id: number;
  vin: string;
  make: string | null;
  model: string | null;
  year: number | null;
  status: 'pending' | 'processing' | 'completed' | 'delivered' | 'failed' | 'rejected';
  createdAt: string;
  updatedAt: string;
  user: User;
  reportType: ReportType;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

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
  amount?: number | string | bigint;
  payer?: string;
  date?: string;
  status?: string;
  report_status?: string;
}

interface VinTrxPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

type ReportTab = 'vehicle-reports' | 'vin-transactions';

export default function ReportsPage() {
  // Tab state - check URL params for initial tab
  const [activeTab, setActiveTab] = useState<ReportTab>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const tab = urlParams.get('tab');
      if (tab === 'vehicle-reports') {
        return 'vehicle-reports';
      }
    }
    return 'vin-transactions';
  });

  // Vehicle Reports state
  const [reports, setReports] = useState<Report[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  // VIN Transactions state
  const [vinTrxRecords, setVinTrxRecords] = useState<VinTrxRecord[]>([]);
  const [vinTrxPagination, setVinTrxPagination] = useState<VinTrxPagination>({
    currentPage: 1,
    totalPages: 0,
    totalCount: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false
  });

  // Shared state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortField, setSortField] = useState<keyof Report>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  // Debounced search term for better performance
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // VIN Transactions specific filters
  const [vinTrxSortField, setVinTrxSortField] = useState<string>('id');
  const [vinTrxSortDirection, setVinTrxSortDirection] = useState<'asc' | 'desc'>('desc');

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
        if (activeTab === 'vin-transactions') {
          fetchVinTrxRecords(0); // Reset retry count
        } else {
          fetchReports();
        }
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

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      if (sortField) {
        params.append('sortBy', sortField);
        params.append('sortOrder', sortDirection);
      }

      if (debouncedSearchTerm) {
        params.append('vin', debouncedSearchTerm);
      }

      const response = await fetch(`/api/admin/reports?${params.toString()}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch reports');
      }

      const data = await response.json();
      setReports(data.reports);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch reports');
      console.error('Error fetching reports:', err);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter, sortField, sortDirection, debouncedSearchTerm]);

  const fetchVinTrxRecords = useCallback(async (retryCount = 0) => {
    setIsLoading(true);
    setError(null);

    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', vinTrxPagination.currentPage.toString());
      params.append('limit', Math.min(vinTrxPagination.limit, 50).toString()); // Cap limit for performance

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      if (vinTrxSortField) {
        params.append('sort_by', vinTrxSortField);
        params.append('sort_order', vinTrxSortDirection);
      }

      if (debouncedSearchTerm) {
        params.append('search', debouncedSearchTerm);
      }

      const url = `/api/vin-trx?${params.toString()}`;
      console.log('Fetching VIN transactions from:', url);

      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(`HTTP ${response.status}: ${errorData.error || response.statusText}`);
      }

      const data = await response.json();
      console.log('VIN transactions response:', data);

      if (data.success) {
        setVinTrxRecords(data.data || []);
        setVinTrxPagination(data.pagination || {
          currentPage: 1,
          totalPages: 0,
          totalCount: 0,
          limit: 10,
          hasNextPage: false,
          hasPrevPage: false
        });
        setError(null); // Clear any previous errors
      } else {
        throw new Error(data.error || 'Failed to fetch VIN transactions');
      }
    } catch (err) {
      console.error('Error fetching VIN transactions:', err);

      let errorMessage = 'Failed to load VIN transactions.';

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

      // Retry logic for network errors
      if (retryCount < 2 && (err instanceof Error && (err.message.includes('Failed to fetch') || err.name === 'AbortError'))) {
        console.log(`Retrying VIN transactions fetch (attempt ${retryCount + 1})`);
        setTimeout(() => fetchVinTrxRecords(retryCount + 1), 1000 * (retryCount + 1)); // Exponential backoff
        return;
      }

      setError(errorMessage);
      setVinTrxRecords([]);
      setVinTrxPagination({
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
        limit: 10,
        hasNextPage: false,
        hasPrevPage: false
      });
    } finally {
      setIsLoading(false);
    }
  }, [vinTrxPagination.currentPage, vinTrxPagination.limit, statusFilter, vinTrxSortField, vinTrxSortDirection, debouncedSearchTerm]);

  // Effect for VIN transactions tab
  useEffect(() => {
    if (activeTab === 'vin-transactions') {
      fetchVinTrxRecords();
    }
  }, [activeTab, vinTrxPagination.currentPage, vinTrxPagination.limit, statusFilter, vinTrxSortField, vinTrxSortDirection, debouncedSearchTerm]); // eslint-disable-line react-hooks/exhaustive-deps

  // Effect for reports tab
  useEffect(() => {
    if (activeTab === 'vehicle-reports') {
      fetchReports();
    }
  }, [activeTab, pagination.page, pagination.limit, statusFilter, sortField, sortDirection, debouncedSearchTerm]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The useEffect hooks will automatically trigger when debouncedSearchTerm changes
  };

  const handleSort = (field: keyof Report) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleVinTrxSort = (field: string) => {
    if (field === vinTrxSortField) {
      setVinTrxSortDirection(vinTrxSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setVinTrxSortField(field);
      setVinTrxSortDirection('asc');
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  const handleVinTrxPageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= vinTrxPagination.totalPages) {
      setVinTrxPagination(prev => ({ ...prev, currentPage: newPage }));
    }
  };

  const handleTabChange = (tab: ReportTab) => {
    setActiveTab(tab);
    setSearchTerm('');
    setStatusFilter('');
    setError(null);
    // useEffect will handle fetching data for the new tab
  };

  const getSortIcon = (field: keyof Report) => {
    if (field !== sortField) return <FaSort className="ml-1 text-gray-400" />;
    return sortDirection === 'asc' ? <FaSortUp className="ml-1 text-primary-500" /> : <FaSortDown className="ml-1 text-primary-500" />;
  };

  const getVinTrxSortIcon = (field: string) => {
    if (field !== vinTrxSortField) return <FaSort className="ml-1 text-gray-400" />;
    return vinTrxSortDirection === 'asc' ? <FaSortUp className="ml-1 text-primary-500" /> : <FaSortDown className="ml-1 text-primary-500" />;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatAmount = (amount?: number | string | bigint) => {
    if (!amount || amount === 0) return 'N/A';
    const numAmount = typeof amount === 'number' ? amount : Number(amount);
    if (isNaN(numAmount)) return 'N/A';
    return `$${numAmount.toFixed(2)}`;
  };

  const getVinTrxStatusBadge = (status?: string) => {
    const statusClasses = {
      'Complete': 'bg-green-100 text-green-800/20',
      'Pending': 'bg-yellow-100 text-yellow-800/20',
      'Processing': 'bg-blue-100 text-blue-800/20',
      'Failed': 'bg-red-100 text-red-800/20',
    };

    const className = statusClasses[status as keyof typeof statusClasses] ||
      'bg-gray-100 text-gray-800/20';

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
      'completed': 'bg-emerald-100 text-emerald-800',
      'delivered': 'bg-green-100 text-green-800',
      'processing': 'bg-blue-100 text-blue-800',
      'pending': 'bg-yellow-100 text-yellow-800',
      'failed': 'bg-red-100 text-red-800',
    };

    const className = statusClasses[reportStatus as keyof typeof statusClasses] ||
      'bg-gray-100 text-gray-800';

    return (
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${className}`}>
        {reportStatus || 'Unknown'}
      </span>
    );
  };

  // Toggle dropdown menu
  const toggleDropdown = (reportId: number, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setOpenDropdown(openDropdown === reportId ? null : reportId);
  };

  // Function to update VIN transaction status
  const updateVinTrxStatus = async (recordId: number, newStatus: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isUpdating !== null) return;

    setIsUpdating(recordId);
    setToast(null);
    setOpenDropdown(null);

    try {
      const response = await fetch(`/api/vin-trx/${recordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to update transaction status to ${newStatus}`);
      }

      // Update the record in the local state
      setVinTrxRecords(vinTrxRecords.map(record =>
        record.id === recordId ? { ...record, status: newStatus } : record
      ));

      // Show success toast
      setToast({
        message: `Transaction status updated to ${newStatus}`,
        type: 'success'
      });

      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (err) {
      console.error('Error updating transaction status:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to update transaction status',
        type: 'error'
      });

      setTimeout(() => {
        setToast(null);
      }, 5000);
    } finally {
      setIsUpdating(null);
    }
  };

  // Function to delete VIN transaction
  const deleteVinTrxRecord = async (recordId: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!confirm('Are you sure you want to delete this transaction record?')) {
      return;
    }

    setIsUpdating(recordId);
    setOpenDropdown(null);

    try {
      const response = await fetch(`/api/vin-trx/${recordId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setVinTrxRecords(vinTrxRecords.filter(record => record.id !== recordId));
        setToast({ message: 'Transaction deleted successfully', type: 'success' });
      } else {
        setToast({ message: 'Failed to delete transaction', type: 'error' });
      }
    } catch (err) {
      setToast({ message: 'Failed to delete transaction', type: 'error' });
    } finally {
      setIsUpdating(null);
    }
  };

  // Function to delete vehicle report
  const deleteVehicleReport = async (reportId: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Find the report to show details in confirmation
    const report = reports.find(r => r.id === reportId);
    const confirmMessage = report
      ? `Are you sure you want to delete this report?\n\nVIN: ${report.vin}\nStatus: ${report.status}\nCreated: ${formatDate(report.createdAt)}\n\nThis action cannot be undone.`
      : 'Are you sure you want to delete this report? This action cannot be undone.';

    if (!confirm(confirmMessage)) {
      return;
    }

    setIsUpdating(reportId);
    setOpenDropdown(null);

    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        // Remove the report from local state
        setReports(reports.filter(report => report.id !== reportId));

        // Update pagination total count
        setPagination(prev => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
          pages: Math.ceil(Math.max(0, prev.total - 1) / prev.limit)
        }));

        setToast({
          message: 'Vehicle report deleted successfully',
          type: 'success'
        });

        // Auto-hide toast after 3 seconds
        setTimeout(() => {
          setToast(null);
        }, 3000);
      } else {
        throw new Error(data.error || 'Failed to delete report');
      }
    } catch (err) {
      console.error('Error deleting vehicle report:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to delete vehicle report',
        type: 'error'
      });

      // Auto-hide toast after 5 seconds
      setTimeout(() => {
        setToast(null);
      }, 5000);
    } finally {
      setIsUpdating(null);
    }
  };

  // Function to update report status
  const updateReportStatus = async (reportId: number, newStatus: Report['status'], e?: React.MouseEvent) => {
    // Stop event propagation to prevent dropdown from closing immediately
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Prevent multiple updates at once
    if (isUpdating !== null) return;

    setIsUpdating(reportId);
    setToast(null);
    // Close dropdown
    setOpenDropdown(null);

    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to update report status to ${newStatus}`);
      }

      // Update the report in the local state
      setReports(reports.map(report =>
        report.id === reportId ? { ...report, status: newStatus } : report
      ));

      // Show success toast
      setToast({
        message: `Report status updated to ${newStatus}`,
        type: 'success'
      });

      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (err) {
      console.error('Error updating report status:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to update report status',
        type: 'error'
      });

      // Auto-hide toast after 5 seconds
      setTimeout(() => {
        setToast(null);
      }, 5000);
    } finally {
      setIsUpdating(null);
    }
  };

  // Function to mark report as delivered (with email notification)
  const markReportAsDelivered = async (reportId: number, e?: React.MouseEvent) => {
    // Stop event propagation to prevent dropdown from closing immediately
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Prevent multiple updates at once
    if (isUpdating !== null) return;

    setIsUpdating(reportId);
    setToast(null);
    // Close dropdown
    setOpenDropdown(null);

    try {
      const response = await fetch(`/api/reports/${reportId}/deliver`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to mark report as delivered');
      }

      // Update the report in the local state
      setReports(reports.map(report =>
        report.id === reportId ? { ...report, status: 'delivered' } : report
      ));

      // Show success toast
      setToast({
        message: 'Report marked as delivered and confirmation email sent',
        type: 'success'
      });

      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (error) {
      console.error('Error marking report as delivered:', error);
      setToast({
        message: error instanceof Error ? error.message : 'Failed to mark report as delivered',
        type: 'error'
      });

      // Auto-hide toast after 5 seconds
      setTimeout(() => {
        setToast(null);
      }, 5000);
    } finally {
      setIsUpdating(null);
    }
  };

  // Function to convert VIN transaction to payment
  const convertVinTrxToPayment = async (recordId: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isUpdating !== null) return;

    setIsUpdating(recordId);
    setToast(null);
    setOpenDropdown(null);

    try {
      const response = await fetch('/api/admin/convert-vintrx-to-payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ vinTrxId: recordId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to convert VIN transaction to payment');
      }

      setToast({
        message: 'VIN transaction successfully converted to payment record',
        type: 'success'
      });

      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (error) {
      console.error('Error converting VIN transaction to payment:', error);
      setToast({
        message: error instanceof Error ? error.message : 'Failed to convert to payment',
        type: 'error'
      });

      setTimeout(() => {
        setToast(null);
      }, 5000);
    } finally {
      setIsUpdating(null);
    }
  };

  // Function to convert all VIN transactions to payments
  const convertAllVinTrxToPayments = async () => {
    if (isUpdating !== null) return;

    setIsUpdating(-1); // Use -1 to indicate bulk operation
    setToast(null);

    try {
      const response = await fetch('/api/admin/convert-vintrx-to-payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ convertAll: true }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to convert VIN transactions to payments');
      }

      setToast({
        message: result.message,
        type: result.data.hasErrors ? 'error' : 'success'
      });

      setTimeout(() => {
        setToast(null);
      }, 5000);

    } catch (error) {
      console.error('Error converting all VIN transactions to payments:', error);
      setToast({
        message: error instanceof Error ? error.message : 'Failed to convert transactions',
        type: 'error'
      });

      setTimeout(() => {
        setToast(null);
      }, 5000);
    } finally {
      setIsUpdating(null);
    }
  };

  // Create a loading component
  const loadingComponent = isLoading && (
    <div className="flex justify-center items-center h-64">
      <FaSpinner className="animate-spin h-8 w-8 text-primary-500" />
      <span className="ml-2 text-gray-600">Loading reports...</span>
    </div>
  );

  // Display error as an alert
  const errorAlert = error && (
    <div className="bg-red-50/20 border border-red-200 rounded-md p-4 my-4">
      <div className="flex">
        <div className="flex-shrink-0">
          <FaExclamationTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
        </div>
        <div className="ml-3 flex-grow">
          <h3 className="text-sm font-medium text-red-800">
            {error.includes('Database connection failed') ? 'Database Connection Error' : 'Error'}
          </h3>
          <div className="mt-2 text-sm text-red-700">
            <p>{error}</p>
            {error.includes('Database connection failed') && (
              <div className="mt-3 text-xs text-red-600">
                <p><strong>Common solutions:</strong></p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Start XAMPP/WAMP and ensure MySQL is running</li>
                  <li>Check if MySQL service is running in Windows Services</li>
                  <li>Verify MySQL is accessible on localhost:3306</li>
                </ul>
              </div>
            )}
          </div>
          {(error.includes('Database connection failed') || error.includes('Failed to connect') || error.includes('Failed to fetch')) && (
            <div className="mt-4">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Toast notification component
  const toastNotification = toast && (
    <div className={`fixed bottom-4 right-4 z-50 rounded-md p-4 shadow-lg ${
      toast.type === 'success'
        ? 'bg-green-50/20 border border-green-200'
        : 'bg-red-50/20 border border-red-200'
    }`}>
      <div className="flex">
        <div className="flex-shrink-0">
          {toast.type === 'success' ? (
            <FaCheck className="h-5 w-5 text-green-400" aria-hidden="true" />
          ) : (
            <FaExclamationTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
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
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Display error alert if there's an error */}
      {errorAlert}

      {/* Display toast notification */}
      {toastNotification}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Reports Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage vehicle reports and VIN transactions
          </p>

        </div>
        <div className="flex space-x-2">
          {activeTab === 'vehicle-reports' && (
            <Link
              href="/admin/reports/new"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <FaPlus className="mr-2" />
              Add New Report
            </Link>
          )}
          {activeTab === 'vin-transactions' && (
            <button
              onClick={convertAllVinTrxToPayments}
              disabled={isUpdating === -1}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdating === -1 ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  Converting...
                </>
              ) : (
                <>
                  <FaDollarSign className="mr-2" />
                  Convert All to Payments
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => handleTabChange('vin-transactions')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'vin-transactions'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center">
              <FaCarAlt className="mr-2" />
              VIN Transactions
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs font-medium">
                {vinTrxPagination.totalCount || 0}
              </span>
            </div>
          </button>
          <button
            onClick={() => handleTabChange('vehicle-reports')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'vehicle-reports'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center">
              <FaFileAlt className="mr-2" />
              Vehicle Reports
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs font-medium">
                {pagination.total || 0}
              </span>
            </div>
          </button>
        </nav>
      </div>

      {/* Show loading component if loading */}
      {loadingComponent}

      {/* Only show the table when not loading */}
      {!isLoading && (
        <div className="bg-white shadow-md rounded-lg overflow-hidden min-h-[600px]">
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
              <form onSubmit={handleSearch} className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder={activeTab === 'vin-transactions' ? "Search transactions..." : "Search by VIN..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </form>
              <div className="flex items-center space-x-2">
                <select
                  className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md leading-5 bg-white text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {activeTab === 'vin-transactions' ? (
                    <>
                      <option value="Complete">Complete</option>
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Failed">Failed</option>
                    </>
                  ) : (
                    <>
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="completed">Completed</option>
                      <option value="delivered">Delivered</option>
                      <option value="failed">Failed</option>
                      <option value="rejected">Rejected</option>
                    </>
                  )}
                </select>
                <button
                  type="button"
                  onClick={handleSearch}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <FaFilter className="mr-2" />
                  Filter
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto min-h-[500px]">
            <table className="min-w-full divide-y divide-gray-200 h-full">
              <thead className="bg-gray-50">
                {activeTab === 'vin-transactions' ? (
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleVinTrxSort('id')}
                    >
                      <div className="flex items-center">
                        ID {getVinTrxSortIcon('id')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleVinTrxSort('name')}
                    >
                      <div className="flex items-center">
                        Customer {getVinTrxSortIcon('name')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleVinTrxSort('vin')}
                    >
                      <div className="flex items-center">
                        VIN {getVinTrxSortIcon('vin')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleVinTrxSort('amount')}
                    >
                      <div className="flex items-center">
                        Amount {getVinTrxSortIcon('amount')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleVinTrxSort('status')}
                    >
                      <div className="flex items-center">
                        Status {getVinTrxSortIcon('status')}
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Report Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleVinTrxSort('date')}
                    >
                      <div className="flex items-center">
                        Date {getVinTrxSortIcon('date')}
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                ) : (
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      #
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('id')}
                    >
                      <div className="flex items-center">
                        ID {getSortIcon('id')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('vin')}
                    >
                      <div className="flex items-center">
                        VIN {getSortIcon('vin')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <div className="flex items-center">
                        Vehicle
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <div className="flex items-center">
                        User
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <div className="flex items-center">
                        Phone
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('status')}
                    >
                      <div className="flex items-center">
                        Status {getSortIcon('status')}
                      </div>
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('createdAt')}
                    >
                      <div className="flex items-center">
                        Created At {getSortIcon('createdAt')}
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                )}
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activeTab === 'vin-transactions' ? (
                  // VIN Transactions Table Content
                  vinTrxRecords.length > 0 ? (
                    vinTrxRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-6 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{record.id}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {record.name || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            {record.email || 'N/A'}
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
                          {getVinTrxStatusBadge(record.status)}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap">
                          {getReportStatusBadge(record.report_status)}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(record.date)}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-right text-sm font-medium">
                        <div className="relative dropdown-container">
                          {/* Action dropdown button */}
                          <button
                            onClick={(e) => toggleDropdown(record.id, e)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-150 ease-in-out shadow-sm"
                            disabled={isUpdating === record.id}
                          >
                            {isUpdating === record.id ? (
                              <FaSpinner className="h-4 w-4 text-gray-500 animate-spin" />
                            ) : (
                              <>
                                Actions <FaEllipsisV className="ml-2 h-4 w-4" />
                              </>
                            )}
                          </button>

                          {openDropdown === record.id && (
                            <div className="dropdown-menu origin-top-right absolute right-0 mt-2 w-64 rounded-lg shadow-xl bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50 max-h-80 overflow-y-auto transform transition-all duration-200 ease-out">
                              <div className="py-2" role="menu" aria-orientation="vertical">
                                <Link
                                  href={`/admin/transactions/${record.id}`}
                                  className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 ease-in-out"
                                  role="menuitem"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <FaEye className="mr-3 h-4 w-4 text-blue-500" />
                                  View Details
                                </Link>
                                <Link
                                  href={`/admin/transactions/${record.id}/edit`}
                                  className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors duration-150 ease-in-out"
                                  role="menuitem"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <FaEdit className="mr-3 h-4 w-4 text-indigo-500" />
                                  Edit Transaction
                                </Link>
                                <div className="border-t border-gray-100 my-1"></div>
                                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                                  Status Actions
                                </div>
                                <button
                                  onClick={(e) => updateVinTrxStatus(record.id, 'Pending', e)}
                                  disabled={record.status === 'Pending'}
                                  className={`flex w-full items-center px-4 py-3 text-sm text-left transition-colors duration-150 ease-in-out ${
                                    record.status === 'Pending'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-yellow-50 hover:text-yellow-700'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaClock className="mr-3 h-4 w-4 text-yellow-500" />
                                  Mark as Pending
                                </button>
                                <button
                                  onClick={(e) => updateVinTrxStatus(record.id, 'Complete', e)}
                                  disabled={record.status === 'Complete'}
                                  className={`flex w-full items-center px-4 py-3 text-sm text-left transition-colors duration-150 ease-in-out ${
                                    record.status === 'Complete'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaCheck className="mr-3 h-4 w-4 text-green-500" />
                                  Mark as Complete
                                </button>
                                <button
                                  onClick={(e) => updateVinTrxStatus(record.id, 'Failed', e)}
                                  disabled={record.status === 'Failed'}
                                  className={`flex w-full items-center px-4 py-3 text-sm text-left transition-colors duration-150 ease-in-out ${
                                    record.status === 'Failed'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-red-50 hover:text-red-700'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaTimes className="mr-3 h-4 w-4 text-red-500" />
                                  Mark as Failed
                                </button>
                                <div className="border-t border-gray-100 my-1"></div>
                                <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                                  Payment Actions
                                </div>
                                <button
                                  onClick={(e) => convertVinTrxToPayment(record.id, e)}
                                  disabled={isUpdating === record.id}
                                  className="flex w-full items-center px-4 py-3 text-sm text-left text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                                  role="menuitem"
                                >
                                  <FaDollarSign className="mr-3 h-4 w-4 text-blue-500" />
                                  Convert to Payment
                                </button>
                                <div className="border-t border-gray-100 my-1"></div>
                                <button
                                  onClick={(e) => deleteVinTrxRecord(record.id, e)}
                                  className="flex w-full items-center px-4 py-3 text-sm text-left text-red-700 hover:bg-red-50 hover:text-red-800 transition-colors duration-150 ease-in-out"
                                  role="menuitem"
                                >
                                  <FaTrash className="mr-3 h-4 w-4 text-red-500" />
                                  Delete Transaction
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500">
                        No VIN transactions found
                      </td>
                    </tr>
                  )
                ) : (
                  reports.length > 0 ? (
                    reports.map((report, index) => (
                      <tr key={report.id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-6 whitespace-nowrap text-sm font-medium text-gray-900">
                          {(pagination.page - 1) * pagination.limit + index + 1}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm font-medium text-gray-900">
                          {report.id}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500 font-mono">
                          {report.vin}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                          {report.make && report.model
                            ? `${report.make} ${report.model} ${report.year || ''}`
                            : 'N/A'}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                          {report.user ? (
                            <div>
                              <div className="font-medium">{report.user.email}</div>
                              <div className="text-xs text-gray-400 mt-1">
                                {report.user.firstName && report.user.lastName
                                  ? `${report.user.firstName} ${report.user.lastName}`
                                  : 'N/A'}
                              </div>
                            </div>
                          ) : 'N/A'}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                          {report.user?.phone || 'N/A'}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            report.status === 'completed' ? 'bg-green-100 text-green-800' :
                            report.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                            report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            report.status === 'rejected' ? 'bg-purple-100 text-purple-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-sm text-gray-500">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-6 whitespace-nowrap text-right text-sm font-medium">
                        <div className="relative dropdown-container">
                          {/* Action dropdown button */}
                          <button
                            onClick={(e) => toggleDropdown(report.id, e)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-150 ease-in-out shadow-sm"
                            disabled={isUpdating === report.id}
                          >
                            {isUpdating === report.id ? (
                              <FaSpinner className="h-4 w-4 text-gray-500 animate-spin" />
                            ) : (
                              <>
                                Actions <FaEllipsisV className="ml-2 h-4 w-4" />
                              </>
                            )}
                          </button>

                          {/* Dropdown menu */}
                          {openDropdown === report.id && (
                            <div className="dropdown-menu origin-top-right absolute right-0 mt-2 w-64 rounded-lg shadow-xl bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50 max-h-80 overflow-y-auto transform transition-all duration-200 ease-out">
                              <div className="py-2" role="menu" aria-orientation="vertical">
                                {/* View Report */}
                                <Link
                                  href={`/admin/reports/${report.id}`}
                                  className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 ease-in-out"
                                  role="menuitem"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <FaEye className="mr-3 h-4 w-4 text-blue-500" />
                                  View Report Details
                                </Link>

                                {/* Mark as Pending */}
                                <button
                                  onClick={(e) => updateReportStatus(report.id, 'pending', e)}
                                  disabled={report.status === 'pending'}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    report.status === 'pending'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaClock className="mr-3 h-4 w-4 text-yellow-500" />
                                  Mark as Pending
                                </button>

                                {/* Complete Report */}
                                <button
                                  onClick={(e) => updateReportStatus(report.id, 'completed', e)}
                                  disabled={report.status === 'completed'}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    report.status === 'completed'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaCheck className="mr-3 h-4 w-4 text-green-500" />
                                  Complete Report
                                </button>

                                {/* Mark as Delivered */}
                                <button
                                  onClick={(e) => markReportAsDelivered(report.id, e)}
                                  disabled={report.status === 'delivered' || report.status !== 'completed'}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    report.status === 'delivered' || report.status !== 'completed'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
                                  }`}
                                  role="menuitem"
                                  title={report.status !== 'completed' ? 'Report must be completed before delivery' : ''}
                                >
                                  <FaCheckCircle className="mr-3 h-4 w-4 text-green-600" />
                                  Mark as Delivered
                                </button>

                                {/* Reject Report */}
                                <button
                                  onClick={(e) => updateReportStatus(report.id, 'rejected', e)}
                                  disabled={report.status === 'rejected'}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    report.status === 'rejected'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaExclamation className="mr-3 h-4 w-4 text-purple-500" />
                                  Reject Report
                                </button>

                                {/* Mark as Failed */}
                                <button
                                  onClick={(e) => updateReportStatus(report.id, 'failed', e)}
                                  disabled={report.status === 'failed'}
                                  className={`flex w-full items-center px-4 py-2 text-sm text-left ${
                                    report.status === 'failed'
                                      ? 'opacity-50 cursor-not-allowed bg-gray-50 text-gray-400'
                                      : 'text-gray-700 hover:bg-gray-100'
                                  }`}
                                  role="menuitem"
                                >
                                  <FaTimes className="mr-3 h-4 w-4 text-red-500" />
                                  Mark as Failed
                                </button>

                                {/* Divider */}
                                <div className="border-t border-gray-100 my-1"></div>

                                {/* Delete Report */}
                                <button
                                  onClick={(e) => deleteVehicleReport(report.id, e)}
                                  className="flex w-full items-center px-4 py-3 text-sm text-left text-red-700 hover:bg-red-50 hover:text-red-800 transition-colors duration-150 ease-in-out"
                                  role="menuitem"
                                >
                                  <FaTrash className="mr-3 h-4 w-4 text-red-500" />
                                  Delete Report
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="px-6 py-4 text-center text-sm text-gray-500">
                        No reports found
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {((activeTab === 'vin-transactions' && vinTrxPagination.totalPages > 1) ||
            (activeTab === 'vehicle-reports' && pagination.pages > 1)) && (
            <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => activeTab === 'vin-transactions' ? handleVinTrxPageChange(vinTrxPagination.currentPage - 1) : handlePageChange(pagination.page - 1)}
                  disabled={activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === 1 : pagination.page === 1}
                  className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                    (activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === 1 : pagination.page === 1)
                      ? 'text-gray-400 bg-gray-100'
                      : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Previous
                </button>
                <button
                  onClick={() => activeTab === 'vin-transactions' ? handleVinTrxPageChange(vinTrxPagination.currentPage + 1) : handlePageChange(pagination.page + 1)}
                  disabled={activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === vinTrxPagination.totalPages : pagination.page === pagination.pages}
                  className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                    (activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === vinTrxPagination.totalPages : pagination.page === pagination.pages)
                      ? 'text-gray-400 bg-gray-100'
                      : 'text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    {activeTab === 'vin-transactions' ? (
                      <>
                        Showing <span className="font-medium">{((vinTrxPagination.currentPage - 1) * vinTrxPagination.limit) + 1}</span> to{' '}
                        <span className="font-medium">
                          {Math.min(vinTrxPagination.currentPage * vinTrxPagination.limit, vinTrxPagination.totalCount)}
                        </span>{' '}
                        of <span className="font-medium">{vinTrxPagination.totalCount}</span> results
                      </>
                    ) : (
                      <>
                        Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                        <span className="font-medium">
                          {Math.min(pagination.page * pagination.limit, pagination.total)}
                        </span>{' '}
                        of <span className="font-medium">{pagination.total}</span> results
                      </>
                    )}
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => activeTab === 'vin-transactions' ? handleVinTrxPageChange(vinTrxPagination.currentPage - 1) : handlePageChange(pagination.page - 1)}
                      disabled={activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === 1 : pagination.page === 1}
                      className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                        (activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === 1 : pagination.page === 1)
                          ? 'text-gray-400'
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span className="sr-only">Previous</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>

                    {/* Page numbers */}
                    {Array.from({ length: Math.min(5, activeTab === 'vin-transactions' ? vinTrxPagination.totalPages : pagination.pages) }, (_, i) => {
                      const totalPages = activeTab === 'vin-transactions' ? vinTrxPagination.totalPages : pagination.pages;
                      const currentPage = activeTab === 'vin-transactions' ? vinTrxPagination.currentPage : pagination.page;

                      let pageNumber;
                      if (totalPages <= 5) {
                        pageNumber = i + 1;
                      } else if (currentPage <= 3) {
                        pageNumber = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNumber = totalPages - 4 + i;
                      } else {
                        pageNumber = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNumber}
                          onClick={() => activeTab === 'vin-transactions' ? handleVinTrxPageChange(pageNumber) : handlePageChange(pageNumber)}
                          className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                            currentPage === pageNumber
                              ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                              : 'bg-white text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => activeTab === 'vin-transactions' ? handleVinTrxPageChange(vinTrxPagination.currentPage + 1) : handlePageChange(pagination.page + 1)}
                      disabled={activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === vinTrxPagination.totalPages : pagination.page === pagination.pages}
                      className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                        (activeTab === 'vin-transactions' ? vinTrxPagination.currentPage === vinTrxPagination.totalPages : pagination.page === pagination.pages)
                          ? 'text-gray-400'
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span className="sr-only">Next</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
