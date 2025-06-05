'use client';

import React, { useState, useEffect } from 'react';
import { PaymentMethod } from '@/types/authorizenet';
import { FaCreditCard } from 'react-icons/fa';

interface PaymentGatewaySettings {
  authorizeNetEnabled: boolean;
  stripeEnabled: boolean;
}

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
  disabled?: boolean;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selectedMethod,
  onMethodChange,
  disabled = false
}) => {
  const [gatewaySettings, setGatewaySettings] = useState<PaymentGatewaySettings>({
    authorizeNetEnabled: true,
    stripeEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Fetch payment gateway settings
  useEffect(() => {
    const fetchGatewaySettings = async () => {
      try {
        const response = await fetch('/api/settings/payment-gateways');
        const data = await response.json();

        if (data.success) {
          setGatewaySettings(data.data);
          setError(''); // Clear any previous errors

          // Check if no payment methods are enabled
          if (!data.data.authorizeNetEnabled && !data.data.stripeEnabled) {
            setError('No payment methods are currently available. Please contact support.');
            return;
          }

          // If the currently selected method is disabled, switch to an enabled one
          if (selectedMethod === 'authorizenet' && !data.data.authorizeNetEnabled && data.data.stripeEnabled) {
            onMethodChange('stripe');
          } else if (selectedMethod === 'stripe' && !data.data.stripeEnabled && data.data.authorizeNetEnabled) {
            onMethodChange('authorizenet');
          }
        } else {
          setError(data.error || 'Failed to load payment options');
        }
      } catch (error) {
        console.error('Error fetching payment gateway settings:', error);
        setError('Unable to load payment options. Please refresh the page.');
        // Keep default settings if fetch fails
      } finally {
        setIsLoading(false);
      }
    };

    fetchGatewaySettings();
  }, [selectedMethod, onMethodChange]);

  const allPaymentMethods = [
    {
      id: 'stripe' as PaymentMethod,
      name: 'Stripe',
      description: 'Pay securely with Stripe Checkout',
      icon: <div className="text-2xl text-blue-600">💳</div>,
      features: ['Secure hosted checkout', 'Multiple payment methods', 'International cards'],
      enabled: gatewaySettings.stripeEnabled
    },
    {
      id: 'authorizenet' as PaymentMethod,
      name: 'Authorize.Net',
      description: 'Pay directly with your credit card',
      icon: <div className="text-2xl text-green-600">🔒</div>,
      features: ['Direct card processing', 'Instant verification', 'US & Canada cards'],
      enabled: gatewaySettings.authorizeNetEnabled
    }
  ];

  // Filter to only show enabled payment methods
  const paymentMethods = allPaymentMethods.filter(method => method.enabled);

  // Show loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Choose Your Payment Method
        </h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading payment options...</span>
        </div>
      </div>
    );
  }

  // Show error state if there's an error
  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg border border-red-200">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Payment Options Unavailable
          </h3>
          <p className="text-red-700 mb-4">
            {error}
          </p>
          <div className="bg-red-50 p-3 rounded-md">
            <p className="text-sm text-red-600">
              Please refresh the page or contact support if the problem persists.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  // Show message if no payment methods are available
  if (paymentMethods.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg border border-red-200">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Payment Methods Unavailable
          </h3>
          <p className="text-red-700 mb-4">
            No payment methods are currently enabled. Please contact support for assistance.
          </p>
          <div className="bg-red-50 p-3 rounded-md">
            <p className="text-sm text-red-600">
              If you're an administrator, you can enable payment methods in the admin dashboard.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Choose Your Payment Method
      </h3>

      <div className={`grid gap-4 ${paymentMethods.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            className={`
              relative border-2 rounded-lg p-4 cursor-pointer transition-all duration-200
              ${selectedMethod === method.id
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
            onClick={() => !disabled && onMethodChange(method.id)}
          >
            {/* Selection indicator */}
            <div className={`
              absolute top-3 right-3 w-5 h-5 rounded-full border-2 transition-all duration-200
              ${selectedMethod === method.id
                ? 'border-blue-500 bg-blue-500'
                : 'border-gray-300 bg-white'
              }
            `}>
              {selectedMethod === method.id && (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
            </div>

            {/* Method content */}
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-1">
                {method.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-lg font-medium text-gray-900 mb-1">
                  {method.name}
                </h4>
                
                <p className="text-sm text-gray-600 mb-3">
                  {method.description}
                </p>
                
                <ul className="space-y-1">
                  {method.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-xs text-gray-500">
                      <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Payment method info */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <FaCreditCard className="text-gray-400" />
          <span>
            {selectedMethod === 'stripe'
              ? 'You will be redirected to Stripe\'s secure checkout page'
              : selectedMethod === 'authorizenet'
              ? 'You will be redirected to our secure payment page with Accept.js tokenization'
              : 'Select a payment method to continue'
            }
          </span>
        </div>

        {/* Show available payment methods count */}
        <div className="mt-2 text-xs text-gray-500">
          {paymentMethods.length === 1
            ? `1 payment method available`
            : `${paymentMethods.length} payment methods available`
          }
          {paymentMethods.length > 1 && (
            <span className="ml-1">• Choose your preferred option</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodSelector;
