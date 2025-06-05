'use client';

import { useState, useEffect } from 'react';
import {
  FaSpinner, FaExclamationTriangle,
  FaCheck, FaTimes, FaBell, FaEye, FaEyeSlash, FaTrash
} from 'react-icons/fa';

interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'payment' | 'admin_login' | 'vin_request';
  isRead: boolean;
  link?: string;
  metadata?: any;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: 'general' | 'payment' | 'admin' | 'system' | 'user_activity';
  soundEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [readFilter, setReadFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);

  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());

      if (readFilter !== 'all') {
        params.append('isRead', readFilter === 'read' ? 'true' : 'false');
      }

      if (typeFilter !== 'all') {
        params.append('type', typeFilter);
      }

      if (priorityFilter !== 'all') {
        params.append('priority', priorityFilter);
      }

      if (categoryFilter !== 'all') {
        params.append('category', categoryFilter);
      }

      const response = await fetch(`/api/admin/notifications?${params.toString()}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch notifications');
      }

      const data = await response.json();
      setNotifications(data.notifications);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications');
      console.error('Error fetching notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [pagination.page, pagination.limit, readFilter, typeFilter, priorityFilter, categoryFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  const markAsRead = async (id: number) => {
    if (isUpdating !== null) return;

    setIsUpdating(id);
    setToast(null);

    try {
      const response = await fetch(`/api/admin/notifications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isRead: true }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to mark notification as read');
      }

      // Update the notification in the local state
      setNotifications(notifications.map(notification =>
        notification.id === id ? { ...notification, isRead: true } : notification
      ));

      // Show success toast
      setToast({
        message: 'Notification marked as read',
        type: 'success'
      });

      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (err) {
      console.error('Error marking notification as read:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to mark notification as read',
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

  const markAsUnread = async (id: number) => {
    if (isUpdating !== null) return;

    setIsUpdating(id);
    setToast(null);

    try {
      const response = await fetch(`/api/admin/notifications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isRead: false }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to mark notification as unread');
      }

      // Update the notification in the local state
      setNotifications(notifications.map(notification =>
        notification.id === id ? { ...notification, isRead: false } : notification
      ));

      // Show success toast
      setToast({
        message: 'Notification marked as unread',
        type: 'success'
      });

      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (err) {
      console.error('Error marking notification as unread:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to mark notification as unread',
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

  const deleteNotification = async (id: number) => {
    if (isUpdating !== null) return;

    if (!confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    setIsUpdating(id);
    setToast(null);

    try {
      const response = await fetch(`/api/admin/notifications/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete notification');
      }

      // Remove the notification from the local state
      setNotifications(notifications.filter(notification => notification.id !== id));

      // Show success toast
      setToast({
        message: 'Notification deleted successfully',
        type: 'success'
      });

      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (err) {
      console.error('Error deleting notification:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to delete notification',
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

  const markAllAsRead = async () => {
    if (isUpdating !== null) return;

    setIsUpdating(-1); // Use -1 to indicate "all"
    setToast(null);

    try {
      const response = await fetch('/api/admin/notifications/mark-all-read', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to mark all notifications as read');
      }

      // Update all notifications in the local state
      setNotifications(notifications.map(notification => ({ ...notification, isRead: true })));

      // Show success toast
      setToast({
        message: `${data.count} notifications marked as read`,
        type: 'success'
      });

      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);

    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      setToast({
        message: err instanceof Error ? err.message : 'Failed to mark all notifications as read',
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

  // Create a loading component
  const loadingComponent = isLoading && (
    <div className="flex justify-center items-center h-64">
      <FaSpinner className="animate-spin h-8 w-8 text-primary-500" />
      <span className="ml-2 text-gray-600">Loading notifications...</span>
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
            Error
          </h3>
          <div className="mt-2 text-sm text-red-700">
            <p>{error}</p>
          </div>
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
        <h1 className="text-2xl font-semibold text-gray-900">
          Notifications
        </h1>
        <button
          onClick={markAllAsRead}
          disabled={isUpdating !== null || notifications.every(n => n.isRead)}
          className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm ${
            isUpdating !== null || notifications.every(n => n.isRead)
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500'
          }`}
        >
          {isUpdating === -1 ? (
            <FaSpinner className="animate-spin mr-2 h-4 w-4" />
          ) : (
            <FaCheck className="mr-2 h-4 w-4" />
          )}
          Mark All as Read
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden border border-blue-200">
        <div className="p-4 border-b border-blue-100 bg-blue-50">
          <h3 className="text-lg font-medium text-blue-900 mb-4">Filter Notifications</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">Status</label>
              <select
                className="block w-full pl-3 pr-10 py-2 border border-blue-300 rounded-md leading-5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={readFilter}
                onChange={(e) => setReadFilter(e.target.value)}
              >
                <option value="all">All Notifications</option>
                <option value="unread">Unread Only</option>
                <option value="read">Read Only</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">Type</label>
              <select
                className="block w-full pl-3 pr-10 py-2 border border-blue-300 rounded-md leading-5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
                <option value="payment">Payment</option>
                <option value="admin_login">Admin Login</option>
                <option value="vin_request">VIN Request</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">Priority</label>
              <select
                className="block w-full pl-3 pr-10 py-2 border border-blue-300 rounded-md leading-5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">Category</label>
              <select
                className="block w-full pl-3 pr-10 py-2 border border-blue-300 rounded-md leading-5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="general">General</option>
                <option value="payment">Payment</option>
                <option value="admin">Admin</option>
                <option value="system">System</option>
                <option value="user_activity">User Activity</option>
              </select>
            </div>
          </div>
        </div>

        {/* Show loading component if loading */}
        {loadingComponent}

        {/* Only show the table when not loading */}
        {!isLoading && (
          <div>
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <FaBell className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No notifications found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {readFilter !== 'all' || typeFilter !== 'all'
                    ? 'Try changing your filters to see more results.'
                    : 'You have no notifications at this time.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Title
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Message
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {notifications.map((notification) => {
                      // Format the date
                      const date = new Date(notification.createdAt);
                      const formattedDate = new Intl.DateTimeFormat('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }).format(date);

                      // Get notification type icon
                      let TypeIcon;
                      let typeClass;
                      switch (notification.type) {
                        case 'success':
                          TypeIcon = <FaCheck className="h-5 w-5" />;
                          typeClass = 'text-green-500';
                          break;
                        case 'warning':
                          TypeIcon = <FaExclamationTriangle className="h-5 w-5" />;
                          typeClass = 'text-yellow-500';
                          break;
                        case 'error':
                          TypeIcon = <FaTimes className="h-5 w-5" />;
                          typeClass = 'text-red-500';
                          break;
                        default:
                          TypeIcon = <FaBell className="h-5 w-5" />;
                          typeClass = 'text-primary-500';
                      }

                      return (
                        <tr key={notification.id} className={notification.isRead ? '' : 'bg-blue-50/10'}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`flex items-center ${typeClass}`}>
                              {TypeIcon}
                              <span className="ml-2 capitalize">{notification.type}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {notification.title}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500 line-clamp-2">
                              {notification.message}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formattedDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              notification.isRead
                                ? 'bg-gray-100 text-gray-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {notification.isRead ? 'Read' : 'Unread'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              {notification.isRead ? (
                                <button
                                  onClick={() => markAsUnread(notification.id)}
                                  disabled={isUpdating === notification.id}
                                  className="text-primary-600 hover:text-primary-900"
                                  title="Mark as Unread"
                                >
                                  {isUpdating === notification.id ? (
                                    <FaSpinner className="h-5 w-5 animate-spin" />
                                  ) : (
                                    <FaEyeSlash className="h-5 w-5" />
                                  )}
                                </button>
                              ) : (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  disabled={isUpdating === notification.id}
                                  className="text-primary-600 hover:text-primary-900"
                                  title="Mark as Read"
                                >
                                  {isUpdating === notification.id ? (
                                    <FaSpinner className="h-5 w-5 animate-spin" />
                                  ) : (
                                    <FaEye className="h-5 w-5" />
                                  )}
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                disabled={isUpdating === notification.id}
                                className="text-red-600 hover:text-red-900"
                                title="Delete"
                              >
                                <FaTrash className="h-5 w-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                      pagination.page === 1
                        ? 'text-gray-400 bg-gray-100'
                        : 'text-gray-700 bg-white hover:bg-gray-50'
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                      pagination.page === pagination.pages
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
                      Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                      <span className="font-medium">
                        {Math.min(pagination.page * pagination.limit, pagination.total)}
                      </span>{' '}
                      of <span className="font-medium">{pagination.total}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                          pagination.page === 1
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
                      {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                        let pageNumber;
                        if (pagination.pages <= 5) {
                          pageNumber = i + 1;
                        } else if (pagination.page <= 3) {
                          pageNumber = i + 1;
                        } else if (pagination.page >= pagination.pages - 2) {
                          pageNumber = pagination.pages - 4 + i;
                        } else {
                          pageNumber = pagination.page - 2 + i;
                        }

                        return (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange(pageNumber)}
                            className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                              pagination.page === pageNumber
                                ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                                : 'bg-white text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      })}

                      <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.pages}
                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                          pagination.page === pagination.pages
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
    </div>
  );
}
