'use client';

import React, { useState, useEffect } from 'react';
import { FaCreditCard, FaToggleOn, FaToggleOff, FaSpinner, FaCheck, FaExclamationTriangle, FaShieldAlt } from 'react-icons/fa';
import { makeAuthenticatedRequest } from '@/lib/utils/csrf';

interface PaymentGatewaySettings {
  authorizeNetEnabled: boolean;
  stripeEnabled: boolean;
}

interface AlertProps {
  type: 'success' | 'error' | 'warning';
  message: string;
  onClose: () => void;
}

const Alert: React.FC<AlertProps> = ({ type, message, onClose }) => {
  const bgColor = type === 'success' ? 'bg-green-50' : type === 'error' ? 'bg-red-50' : 'bg-yellow-50';
  const textColor = type === 'success' ? 'text-green-800' : type === 'error' ? 'text-red-800' : 'text-yellow-800';
  const borderColor = type === 'success' ? 'border-green-200' : type === 'error' ? 'border-red-200' : 'border-yellow-200';
  const icon = type === 'success' ? <FaCheck /> : <FaExclamationTriangle />;

  return (
    <div className={`${bgColor} ${borderColor} border rounded-md p-4 mb-4`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <span className={`${textColor}`}>{icon}</span>
        </div>
        <div className="ml-3">
          <p className={`text-sm ${textColor}`}>{message}</p>
        </div>
        <div className="ml-auto pl-3">
          <div className="-mx-1.5 -my-1.5">
            <button
              type="button"
              className={`inline-flex rounded-md p-1.5 ${textColor} hover:bg-opacity-20 focus:outline-none focus:ring-2 focus:ring-offset-2`}
              onClick={onClose}
            >
              <span className="sr-only">Dismiss</span>
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentGatewaySettings: React.FC = () => {
  const [settings, setSettings] = useState<PaymentGatewaySettings>({
    authorizeNetEnabled: true,
    stripeEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);

  // Fetch current settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await makeAuthenticatedRequest('/api/admin/settings/payment-gateways', {
          method: 'GET'
        });

        if (!response.ok) {
          if (response.status === 401) {
            setAlert({ type: 'error', message: 'Authentication required. Please log in again.' });
          } else if (response.status === 403) {
            setAlert({ type: 'error', message: 'Insufficient privileges to access payment gateway settings.' });
          } else {
            setAlert({ type: 'error', message: 'Failed to load payment gateway settings' });
          }
          return;
        }

        const data = await response.json();

        if (data.success) {
          setSettings(data.data);
        } else {
          setAlert({ type: 'error', message: data.error || 'Failed to load payment gateway settings' });
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        setAlert({ type: 'error', message: 'Network error: Failed to load payment gateway settings' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const updateSettings = async (newSettings: Partial<PaymentGatewaySettings>) => {
    setIsSaving(true);
    setAlert(null);

    try {
      const response = await makeAuthenticatedRequest('/api/admin/settings/payment-gateways', {
        method: 'PUT',
        body: JSON.stringify(newSettings),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 401) {
          setAlert({ type: 'error', message: 'Authentication required. Please log in again.' });
        } else if (response.status === 403) {
          if (errorData.code === 'CSRF_VALIDATION_FAILED') {
            setAlert({ type: 'error', message: 'Security validation failed. Please refresh the page and try again.' });
          } else {
            setAlert({ type: 'error', message: 'Insufficient privileges to modify payment gateway settings.' });
          }
        } else if (response.status === 400) {
          setAlert({ type: 'error', message: errorData.error || 'Invalid request. Please check your input.' });
        } else {
          setAlert({ type: 'error', message: errorData.error || 'Failed to update settings' });
        }
        return;
      }

      const data = await response.json();

      if (data.success) {
        setSettings(data.data);
        setAlert({ type: 'success', message: data.message || 'Settings updated successfully' });
      } else {
        setAlert({ type: 'error', message: data.error || 'Failed to update settings' });
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      setAlert({ type: 'error', message: 'Network error: Failed to update settings' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = (gateway: 'authorizenet' | 'stripe') => {
    if (gateway === 'authorizenet') {
      updateSettings({ authorizeNetEnabled: !settings.authorizeNetEnabled });
    } else {
      updateSettings({ stripeEnabled: !settings.stripeEnabled });
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-center py-8">
            <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
            <span className="ml-2 text-gray-600">Loading payment gateway settings...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <FaCreditCard className="h-6 w-6 text-blue-600 mr-3" />
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Payment Gateway Settings
            </h3>
          </div>
          <div className="flex items-center text-sm text-green-600">
            <FaShieldAlt className="h-4 w-4 mr-1" />
            <span>Secured</span>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Control which payment gateways are available to customers when purchasing VIN reports.
          At least one payment gateway must remain enabled. All changes are logged for security.
        </p>

        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        )}

        <div className="space-y-6">
          {/* Stripe Setting */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center">
              <div className="text-2xl mr-4">💳</div>
              <div>
                <h4 className="text-lg font-medium text-gray-900">Stripe</h4>
                <p className="text-sm text-gray-500">
                  Secure hosted checkout with multiple payment methods
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('stripe')}
              disabled={isSaving || (!settings.stripeEnabled && !settings.authorizeNetEnabled)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                settings.stripeEnabled ? 'bg-blue-600' : 'bg-gray-200'
              } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.stripeEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Authorize.Net Setting */}
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center">
              <div className="text-2xl mr-4">🔒</div>
              <div>
                <h4 className="text-lg font-medium text-gray-900">Authorize.Net</h4>
                <p className="text-sm text-gray-500">
                  Direct card processing with instant verification
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('authorizenet')}
              disabled={isSaving || (!settings.authorizeNetEnabled && !settings.stripeEnabled)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                settings.authorizeNetEnabled ? 'bg-blue-600' : 'bg-gray-200'
              } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.authorizeNetEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Status Information */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Current Status</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <div>Stripe: <span className={settings.stripeEnabled ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
              {settings.stripeEnabled ? 'Enabled' : 'Disabled'}
            </span></div>
            <div>Authorize.Net: <span className={settings.authorizeNetEnabled ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
              {settings.authorizeNetEnabled ? 'Enabled' : 'Disabled'}
            </span></div>
          </div>
        </div>

        {isSaving && (
          <div className="mt-4 flex items-center text-sm text-gray-600">
            <FaSpinner className="animate-spin h-4 w-4 mr-2" />
            Saving changes...
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentGatewaySettings;
