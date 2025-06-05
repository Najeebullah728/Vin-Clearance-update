'use client';

import React, { useState } from 'react';
import { PaymentFormData } from '@/types/authorizenet';
import { FaCreditCard, FaLock, FaSpinner, FaExclamationTriangle, FaTimes, FaRedo } from 'react-icons/fa';
import { isTestCard, isProductionEnvironment } from '@/lib/utils/testCardDetection';

interface PaymentError {
  message: string;
  errorType?: 'card_declined' | 'invalid_card' | 'expired_card' | 'insufficient_funds' | 'invalid_cvv' | 'invalid_address' | 'processing_error' | 'authentication_error' | 'network_error' | 'unknown_error';
  retryable?: boolean;
}

interface AuthorizeNetFormProps {
  onSubmit: (formData: PaymentFormData) => Promise<void>;
  isProcessing: boolean;
  reportDetails: {
    id: number;
    price: number;
    currency: string;
    vin: string;
    reportTypeName: string;
  };
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  userId: number;
}

const AuthorizeNetForm: React.FC<AuthorizeNetFormProps> = ({
  onSubmit,
  isProcessing,
  reportDetails,
  customerInfo,
  userId
}) => {
  // Add safety checks for reportDetails
  if (!reportDetails) {
    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="text-center text-gray-500">
          Loading payment form...
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState<PaymentFormData>({
    firstName: customerInfo?.firstName || '',
    lastName: customerInfo?.lastName || '',
    email: customerInfo?.email || '',
    phone: customerInfo?.phone || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    cardNumber: '',
    expirationMonth: '',
    expirationYear: '',
    cardCode: '',
    amount: reportDetails?.reportType?.price || 0,
    currency: reportDetails?.reportType?.currency || 'USD',
    reportId: reportDetails?.id || 0,
    userId: userId || 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentError, setPaymentError] = useState<PaymentError | null>(null);
  const [hasAttemptedPayment, setHasAttemptedPayment] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Clear payment error when user modifies payment-related fields
    if (paymentError && ['cardNumber', 'expirationMonth', 'expirationYear', 'cardCode', 'address', 'city', 'state', 'zip'].includes(name)) {
      setPaymentError(null);
    }

    // Format card number with spaces and validate for test cards
    if (name === 'cardNumber') {
      const cleanValue = value.replace(/\D/g, '');
      const formattedValue = cleanValue.replace(/(\d{4})(?=\d)/g, '$1 ');

      // Check for test cards in real-time if in production
      if (isProductionEnvironment() && cleanValue.length >= 13 && isTestCard(cleanValue)) {
        setErrors(prev => ({
          ...prev,
          cardNumber: 'Test credit card numbers are not allowed. Please use a real credit card.'
        }));
      }

      setFormData(prev => ({ ...prev, [name]: formattedValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields
    if (!formData.cardNumber.replace(/\s/g, '')) {
      newErrors.cardNumber = 'Card number is required';
    } else if (formData.cardNumber.replace(/\s/g, '').length < 13) {
      newErrors.cardNumber = 'Card number must be at least 13 digits';
    } else if (isProductionEnvironment() && isTestCard(formData.cardNumber)) {
      newErrors.cardNumber = 'Test credit card numbers are not allowed. Please use a real credit card.';
    }

    if (!formData.expirationMonth) {
      newErrors.expirationMonth = 'Expiration month is required';
    }

    if (!formData.expirationYear) {
      newErrors.expirationYear = 'Expiration year is required';
    }

    if (!formData.cardCode) {
      newErrors.cardCode = 'Security code is required';
    } else if (formData.cardCode.length < 3) {
      newErrors.cardCode = 'Security code must be at least 3 digits';
    }

    if (!formData.zip) {
      newErrors.zip = 'ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Clear previous payment error
    setPaymentError(null);
    setHasAttemptedPayment(true);

    try {
      // Clean card number for submission
      const cleanedFormData = {
        ...formData,
        cardNumber: formData.cardNumber.replace(/\s/g, '')
      };

      await onSubmit(cleanedFormData);
    } catch (error: any) {
      // Handle payment error
      console.error('Payment submission error:', error);

      // Extract error information from the error object
      const errorMessage = error.message || 'An unexpected error occurred while processing your payment.';
      const errorType = error.errorType || 'unknown_error';
      const retryable = error.retryable !== false;

      setPaymentError({
        message: errorMessage,
        errorType: errorType,
        retryable: retryable
      });

      // Clear sensitive card data on certain error types
      if (['invalid_card', 'expired_card', 'invalid_cvv'].includes(errorType)) {
        setFormData(prev => ({
          ...prev,
          cardNumber: '',
          expirationMonth: '',
          expirationYear: '',
          cardCode: ''
        }));
      } else if (errorType === 'invalid_cvv') {
        // Only clear CVV for CVV errors
        setFormData(prev => ({
          ...prev,
          cardCode: ''
        }));
      }
    }
  };

  const handleRetryPayment = () => {
    setPaymentError(null);
    setHasAttemptedPayment(false);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 20 }, (_, i) => currentYear + i);
  const months = [
    { value: '01', label: '01 - January' },
    { value: '02', label: '02 - February' },
    { value: '03', label: '03 - March' },
    { value: '04', label: '04 - April' },
    { value: '05', label: '05 - May' },
    { value: '06', label: '06 - June' },
    { value: '07', label: '07 - July' },
    { value: '08', label: '08 - August' },
    { value: '09', label: '09 - September' },
    { value: '10', label: '10 - October' },
    { value: '11', label: '11 - November' },
    { value: '12', label: '12 - December' }
  ];

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex items-center space-x-2 mb-4">
        <FaCreditCard className="text-green-600" />
        <h3 className="text-lg font-semibold text-gray-900">
          Pay with Authorize.Net
        </h3>
        <FaLock className="text-gray-400 text-sm" />
      </div>

      {/* Payment Error Display */}
      {paymentError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <FaExclamationTriangle className="text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="text-red-800 font-medium mb-1">Payment Failed</h4>
              <p className="text-red-700 text-sm mb-3">{paymentError.message}</p>

              {paymentError.retryable && (
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={handleRetryPayment}
                    className="inline-flex items-center space-x-2 px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                  >
                    <FaRedo className="text-xs" />
                    <span>Try Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentError(null)}
                    className="inline-flex items-center space-x-2 px-3 py-1.5 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                  >
                    <FaTimes className="text-xs" />
                    <span>Dismiss</span>
                  </button>
                </div>
              )}

              {!paymentError.retryable && (
                <div className="text-red-600 text-sm">
                  <p>Please contact customer support for assistance.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Card Number */}
        <div>
          <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
            Card Number *
          </label>
          <input
            type="text"
            id="cardNumber"
            name="cardNumber"
            value={formData.cardNumber}
            onChange={handleInputChange}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.cardNumber ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isProcessing}
          />
          {errors.cardNumber && (
            <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>
          )}
        </div>

        {/* Expiration Date and CVV */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label htmlFor="expirationMonth" className="block text-sm font-medium text-gray-700 mb-1">
              Month *
            </label>
            <select
              id="expirationMonth"
              name="expirationMonth"
              value={formData.expirationMonth}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.expirationMonth ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing}
            >
              <option value="">Month</option>
              {months.map(month => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
            {errors.expirationMonth && (
              <p className="text-red-500 text-sm mt-1">{errors.expirationMonth}</p>
            )}
          </div>

          <div>
            <label htmlFor="expirationYear" className="block text-sm font-medium text-gray-700 mb-1">
              Year *
            </label>
            <select
              id="expirationYear"
              name="expirationYear"
              value={formData.expirationYear}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.expirationYear ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing}
            >
              <option value="">Year</option>
              {years.map(year => (
                <option key={year} value={year.toString()}>
                  {year}
                </option>
              ))}
            </select>
            {errors.expirationYear && (
              <p className="text-red-500 text-sm mt-1">{errors.expirationYear}</p>
            )}
          </div>

          <div>
            <label htmlFor="cardCode" className="block text-sm font-medium text-gray-700 mb-1">
              CVV *
            </label>
            <input
              type="text"
              id="cardCode"
              name="cardCode"
              value={formData.cardCode}
              onChange={handleInputChange}
              placeholder="123"
              maxLength={4}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.cardCode ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing}
            />
            {errors.cardCode && (
              <p className="text-red-500 text-sm mt-1">{errors.cardCode}</p>
            )}
          </div>
        </div>

        {/* Billing Address */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="123 Main St"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isProcessing}
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="New York"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isProcessing}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
              State
            </label>
            <input
              type="text"
              id="state"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              placeholder="NY"
              maxLength={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isProcessing}
            />
          </div>

          <div>
            <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">
              ZIP Code *
            </label>
            <input
              type="text"
              id="zip"
              name="zip"
              value={formData.zip}
              onChange={handleInputChange}
              placeholder="10001"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.zip ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing}
            />
            {errors.zip && (
              <p className="text-red-500 text-sm mt-1">{errors.zip}</p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isProcessing}
          className="w-full bg-green-600 text-white py-3 px-4 rounded-md font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center space-x-2">
              <FaSpinner className="animate-spin" />
              <span>Processing Payment...</span>
            </div>
          ) : (
            `Pay $${(reportDetails?.reportType?.price || 0).toFixed(2)} ${(reportDetails?.reportType?.currency || 'USD').toUpperCase()}`
          )}
        </button>
      </form>

      {/* Security Notice */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <FaLock className="text-gray-400" />
          <span>Your payment information is encrypted and secure</span>
        </div>
      </div>
    </div>
  );
};

export default AuthorizeNetForm;
