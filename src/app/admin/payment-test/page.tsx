'use client';

import React, { useState, useEffect } from 'react';
import { FaToggleOn, FaToggleOff, FaSpinner, FaCheck, FaExclamationTriangle } from 'react-icons/fa';

interface PaymentGatewaySettings {
  stripeEnabled: boolean;
  authorizeNetEnabled: boolean;
}

/**
 * Admin Payment Gateway Test Page
 * Allows administrators to test and toggle payment gateway settings
 */
const PaymentGatewayTestPage = () => {
  const [settings, setSettings] = useState<PaymentGatewaySettings>({
    stripeEnabled: false,
    authorizeNetEnabled: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch current settings
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/settings/payment-gateways');
      const data = await response.json();
      
      if (data.success) {
        setSettings(data.data);
      } else {
        setMessage({ type: 'error', text: 'Failed to load settings' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error loading settings' });
    } finally {
      setIsLoading(false);
    }
  };

  const updateSettings = async (newSettings: PaymentGatewaySettings) => {
    try {
      setIsSaving(true);
      setMessage(null);

      const response = await fetch('/api/settings/payment-gateways', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSettings),
      });

      const data = await response.json();

      if (data.success) {
        setSettings(newSettings);
        setMessage({ type: 'success', text: 'Settings updated successfully!' });
        
        // Clear success message after 3 seconds
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update settings' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error updating settings' });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStripe = () => {
    const newSettings = { ...settings, stripeEnabled: !settings.stripeEnabled };
    updateSettings(newSettings);
  };

  const toggleAuthorizeNet = () => {
    const newSettings = { ...settings, authorizeNetEnabled: !settings.authorizeNetEnabled };
    updateSettings(newSettings);
  };

  const testPaymentFlow = () => {
    // Open the get-report page in a new tab to test the payment flow
    window.open('/get-report', '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading payment gateway settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Payment Gateway Management</h1>
          <p className="text-gray-600 mt-2">
            Configure which payment methods are available to customers on the get-report page.
          </p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            <div className="flex items-center space-x-2">
              {message.type === 'success' ? (
                <FaCheck className="text-green-600" />
              ) : (
                <FaExclamationTriangle className="text-red-600" />
              )}
              <span>{message.text}</span>
            </div>
          </div>
        )}

        {/* Payment Gateway Settings */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Gateway Settings</h2>
          
          <div className="space-y-6">
            {/* Stripe Setting */}
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900">Stripe</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Secure hosted checkout with multiple payment methods
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  Features: Credit cards, digital wallets, international payments
                </div>
              </div>
              
              <button
                onClick={toggleStripe}
                disabled={isSaving}
                className={`ml-4 p-2 rounded-lg transition-colors ${
                  settings.stripeEnabled
                    ? 'text-blue-600 hover:bg-blue-50'
                    : 'text-gray-400 hover:bg-gray-50'
                } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {settings.stripeEnabled ? (
                  <FaToggleOn className="text-3xl" />
                ) : (
                  <FaToggleOff className="text-3xl" />
                )}
              </button>
            </div>

            {/* Authorize.Net Setting */}
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900">Authorize.Net</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Direct card processing with Accept.js tokenization
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  Features: PCI DSS compliant, instant verification, US & Canada cards
                </div>
              </div>
              
              <button
                onClick={toggleAuthorizeNet}
                disabled={isSaving}
                className={`ml-4 p-2 rounded-lg transition-colors ${
                  settings.authorizeNetEnabled
                    ? 'text-green-600 hover:bg-green-50'
                    : 'text-gray-400 hover:bg-gray-50'
                } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {settings.authorizeNetEnabled ? (
                  <FaToggleOn className="text-3xl" />
                ) : (
                  <FaToggleOff className="text-3xl" />
                )}
              </button>
            </div>
          </div>

          {/* Status Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Current Status</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${settings.stripeEnabled ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                <span className={settings.stripeEnabled ? 'text-blue-700' : 'text-gray-500'}>
                  Stripe: {settings.stripeEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${settings.authorizeNetEnabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className={settings.authorizeNetEnabled ? 'text-green-700' : 'text-gray-500'}>
                  Authorize.Net: {settings.authorizeNetEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
            
            {!settings.stripeEnabled && !settings.authorizeNetEnabled && (
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="flex items-center space-x-2 text-yellow-700">
                  <FaExclamationTriangle />
                  <span className="text-sm font-medium">
                    Warning: No payment methods are enabled. Customers will not be able to complete purchases.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Test Payment Flow */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Payment Flow</h2>
          <p className="text-gray-600 mb-4">
            Test how the payment method selection appears to customers on the get-report page.
          </p>
          
          <button
            onClick={testPaymentFlow}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Open Get Report Page
          </button>
        </div>

        {/* API Information */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">API Information</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <div><strong>Endpoint:</strong> <code className="bg-gray-100 px-2 py-1 rounded">/api/settings/payment-gateways</code></div>
            <div><strong>Methods:</strong> GET (fetch settings), PUT (update settings)</div>
            <div><strong>Current Settings:</strong></div>
            <pre className="bg-gray-100 p-3 rounded-lg mt-2 text-xs overflow-x-auto">
{JSON.stringify(settings, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentGatewayTestPage;
