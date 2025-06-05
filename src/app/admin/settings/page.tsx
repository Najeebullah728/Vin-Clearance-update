'use client';

import { useState, useEffect } from 'react';
import { FaSave, FaLock, FaDatabase, FaEnvelope, FaGlobe, FaCreditCard, FaSpinner } from 'react-icons/fa';
import ChangePasswordForm from '@/components/admin/ChangePasswordForm';
import PaymentGatewaySettings from '@/components/admin/PaymentGatewaySettings';

export default function SettingsPage() {
  const [user, setUser] = useState<{ id: number; email: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    app_name: 'VIN Clearance',
    support_email: 'support@vinclearance.com',
    site_url: 'https://vinclearance.com',
    session_timeout: 60,
    enable_2fa: true,
    log_admin_actions: true,
    enforce_strong_password: true
  });
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    // Fetch the current admin user
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch('/api/admin/current-user');
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch (error) {
        console.error('Error fetching current user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setAlert(null);

    try {
      // Here you would typically save the settings to your backend
      // For now, we'll just simulate a save operation
      await new Promise(resolve => setTimeout(resolve, 1000));

      setAlert({ type: 'success', message: 'Settings saved successfully!' });
    } catch (error) {
      console.error('Error saving settings:', error);
      setAlert({ type: 'error', message: 'Failed to save settings. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      {alert && (
        <div className={`rounded-md p-4 ${alert.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <div className="flex">
            <div className="ml-3">
              <p className={`text-sm font-medium ${alert.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                {alert.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h1 className="text-2xl font-semibold text-gray-900">
          System Settings
        </h1>
        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <>
              <FaSpinner className="animate-spin mr-2" />
              Saving...
            </>
          ) : (
            <>
              <FaSave className="mr-2" />
              Save Changes
            </>
          )}
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Application Settings
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Configure system-wide settings for the application.
          </p>
        </div>

        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label htmlFor="app_name" className="block text-sm font-medium text-gray-700">
                Application Name
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  name="app_name"
                  id="app_name"
                  className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  value={settings.app_name}
                  onChange={(e) => handleInputChange('app_name', e.target.value)}
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="support_email" className="block text-sm font-medium text-gray-700">
                Support Email
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaEnvelope className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  type="email"
                  name="support_email"
                  id="support_email"
                  className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  value={settings.support_email}
                  onChange={(e) => handleInputChange('support_email', e.target.value)}
                />
              </div>
            </div>

            <div className="sm:col-span-6">
              <label htmlFor="site_url" className="block text-sm font-medium text-gray-700">
                Site URL
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaGlobe className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  type="url"
                  name="site_url"
                  id="site_url"
                  className="focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  value={settings.site_url}
                  onChange={(e) => handleInputChange('site_url', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaDatabase className="mr-2 text-primary-500" />
            Database Settings
          </h3>
        </div>

        <div className="px-4 py-5 sm:p-6">
          <p className="text-sm text-gray-500 mb-4">
            Database connection settings are managed through environment variables for security reasons.
            Current connection status is shown below.
          </p>

          <div className="bg-gray-50 p-4 rounded-md">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="h-4 w-4 rounded-full bg-green-500 flex items-center justify-center">
                  <span className="animate-ping absolute h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                </span>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-gray-900">Connected</h3>
                <p className="text-xs text-gray-500">MySQL Database: vin_clearance_db</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <FaLock className="mr-2 text-primary-500" />
            Security Settings
          </h3>
        </div>

        <div className="px-4 py-5 sm:p-6">
          <div className="space-y-4">
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded"
                  defaultChecked
                />
                <span className="ml-2 text-sm text-gray-700">
                  Enable two-factor authentication for admin users
                </span>
              </label>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded"
                  defaultChecked
                />
                <span className="ml-2 text-sm text-gray-700">
                  Log all admin actions
                </span>
              </label>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded"
                  defaultChecked
                />
                <span className="ml-2 text-sm text-gray-700">
                  Enforce strong password policy
                </span>
              </label>
            </div>

            <div>
              <label htmlFor="session_timeout" className="block text-sm font-medium text-gray-700">
                Admin Session Timeout (minutes)
              </label>
              <div className="mt-1">
                <input
                  type="number"
                  name="session_timeout"
                  id="session_timeout"
                  className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  defaultValue="60"
                  min="5"
                  max="1440"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Gateway Settings */}
      <PaymentGatewaySettings />

      {/* Password Change Form */}
      {user && <ChangePasswordForm userId={user.id} />}

      {!user && !isLoading && (
        <div className="bg-yellow-50/20 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FaLock className="h-5 w-5 text-yellow-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Authentication Required
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>Please log in again to change your password.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
