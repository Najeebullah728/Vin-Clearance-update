'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FaTachometerAlt,
  FaUsers,
  FaFileAlt,
  FaCreditCard,
  FaCog,
  FaBars,
  FaTimes,
  FaSearch,
  FaCarAlt,
  FaChartBar,
  FaHistory,
  FaBell,
  FaQuestionCircle,
  FaUserCircle,
  FaChevronDown,
  FaChevronRight,
  FaHome,
  FaSpinner,
  FaCheck,
  FaExclamationTriangle
} from 'react-icons/fa';
import RealTimeNotifications from '@/components/admin/RealTimeNotifications';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';





  // Handle logout
  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', {
        method: 'DELETE',
      });
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search functionality
    console.log('Searching for:', searchQuery);
    // You would typically redirect to a search results page or filter the current view
  };



  // Helper function to render navigation items
  function renderNavItems() {
    // Define navigation items with grouping
    const navGroups = [
      {
        id: 'main',
        label: 'Main',
        items: [
          { path: '/admin/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
        ]
      },
      {
        id: 'management',
        label: 'Management',
        items: [
          { path: '/admin/users', label: 'Users', icon: <FaUsers /> },
          { path: '/admin/reports', label: 'Reports', icon: <FaFileAlt /> },
          { path: '/admin/transactions', label: 'VIN Transactions', icon: <FaCarAlt /> },
        ]
      },
      {
        id: 'finance',
        label: 'Finance',
        items: [
          { path: '/admin/payments', label: 'Payments', icon: <FaCreditCard /> },
          { path: '/admin/statistics', label: 'Statistics', icon: <FaChartBar /> },
        ]
      },
      {
        id: 'system',
        label: 'System',
        items: [
          { path: '/admin/logs', label: 'Activity Logs', icon: <FaHistory /> },
          { path: '/admin/notifications', label: 'Notifications', icon: <FaBell /> },
          { path: '/admin/test-notifications', label: 'Test Notifications', icon: <FaBell /> },
          { path: '/admin/settings', label: 'Settings', icon: <FaCog /> },
        ]
      }
    ];

    return (
      <div className="space-y-4">
        {navGroups.map((group) => (
          <div key={group.id} className="space-y-1">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {group.label}
            </h3>
            {group.items.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-primary-100/30 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span className={`mr-3 h-5 w-5 ${isActive ? 'text-primary-500' : 'text-gray-500 group-hover:text-gray-600'}`}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  // Helper function to get page title based on pathname
  function getPageTitle(path: string) {
    const pathSegments = path.split('/').filter(Boolean);
    if (pathSegments.length < 2) return 'Admin';

    const pageName = pathSegments[1];

    // Format the page name with proper capitalization and spacing
    const formattedName = pageName
      .replace(/([A-Z])/g, ' $1') // Add space before capital letters
      .replace(/^./, (str) => str.toUpperCase()); // Capitalize first letter

    return formattedName;
  }

  // If it's the login page, don't show the admin layout
  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar for mobile */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`} aria-hidden="true">
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        ></div>

        <div className="fixed inset-y-0 left-0 flex max-w-xs w-full bg-white shadow-xl transition-transform">
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
              <div className="flex items-center">
                <span className="text-xl font-bold text-primary-600">
                  Vin Clearance
                </span>
              </div>
              <button
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="sr-only">Close sidebar</span>
                <FaTimes className="h-6 w-6 text-gray-500" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 flex flex-col overflow-y-auto">
              {/* Admin info */}
              <div className="px-4 py-4 border-b border-gray-200">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FaUserCircle className="h-10 w-10 text-primary-500" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Admin User</p>
                    <p className="text-xs text-gray-500">Administrator</p>
                  </div>
                </div>
              </div>

              {/* Search box */}
              <div className="px-4 py-3 border-b border-gray-200">
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full bg-gray-100 border-0 rounded-md py-2 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaSearch className="h-4 w-4 text-gray-400" />
                  </div>
                </form>
              </div>

              <nav className="flex-1 px-2 py-4 space-y-1">
                {renderNavItems()}
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col h-0 flex-1 bg-white border-r border-gray-200">
            <div className="flex items-center h-16 flex-shrink-0 px-4 border-b border-gray-200">
              <span className="text-xl font-bold text-primary-600">
                Vin Clearance
              </span>
            </div>

            {/* Admin info */}
            <div className="px-4 py-4 border-b border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <FaUserCircle className="h-10 w-10 text-primary-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Admin User</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
              </div>
            </div>

            {/* Search box */}
            <div className="px-4 py-3 border-b border-gray-200">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full bg-gray-100 border-0 rounded-md py-2 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
              </form>
            </div>

            <div className="flex-1 flex flex-col overflow-y-auto">
              <nav className="flex-1 px-2 py-4 space-y-1">
                {renderNavItems()}
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Header */}
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <FaBars className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="flex-1 px-4 flex justify-between">
            {/* Breadcrumb */}
            <div className="flex-1 flex items-center">
              <nav className="flex" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-4">
                  <li>
                    <div>
                      <Link href="/admin/dashboard" className="text-gray-400 hover:text-gray-500">
                        <FaHome className="flex-shrink-0 h-5 w-5" aria-hidden="true" />
                        <span className="sr-only">Home</span>
                      </Link>
                    </div>
                  </li>
                  <li>
                    <div className="flex items-center">
                      <FaChevronRight className="flex-shrink-0 h-4 w-4 text-gray-400" aria-hidden="true" />
                      <span className="ml-4 text-lg font-medium text-gray-900">
                        {getPageTitle(pathname)}
                      </span>
                    </div>
                  </li>
                </ol>
              </nav>
            </div>

            {/* Right side buttons */}
            <div className="ml-4 flex items-center md:ml-6 space-x-3">
              {/* Help button */}
              <button
                className="p-1 rounded-full text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                aria-label="Help"
              >
                <FaQuestionCircle className="h-6 w-6" aria-hidden="true" />
              </button>

              {/* Real-time Notifications */}
              <RealTimeNotifications />

              {/* User menu */}
              <div className="relative">
                <button
                  className="flex items-center max-w-xs text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-label="User menu"
                >
                  <span className="sr-only">Open user menu</span>
                  <div className="flex items-center">
                    <FaUserCircle className="h-8 w-8 text-primary-500" />
                    <FaChevronDown className="ml-1 h-4 w-4 text-gray-500" />
                  </div>
                </button>

                {/* User dropdown panel */}
                {userMenuOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                    <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                      <Link
                        href="/admin/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Your Profile
                      </Link>
                      <Link
                        href="/admin/settings"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main content area */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
