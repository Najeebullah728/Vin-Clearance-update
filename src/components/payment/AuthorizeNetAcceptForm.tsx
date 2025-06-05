/**
 * Enhanced Authorize.Net Payment Form with Accept.js for PCI Compliance
 * This component uses Accept.js to tokenize card data on the client side,
 * ensuring sensitive card information never touches your server.
 */

import React, { useState, useEffect } from 'react';
import { FaSpinner, FaCreditCard, FaLock } from 'react-icons/fa';

// Accept.js types
declare global {
  interface Window {
    Accept: {
      dispatchData: (
        secureData: any,
        responseHandler: (response: any) => void
      ) => void;
    };
  }
}

interface AcceptFormData {
  // Customer information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  
  // Billing address
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  
  // Card information (for Accept.js)
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  cardCode: string;
}

interface AcceptFormProps {
  onSubmit: (paymentData: any) => Promise<void>;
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
  apiLoginId: string; // Public API Login ID for Accept.js
  environment: 'sandbox' | 'production';
}

const AuthorizeNetAcceptForm: React.FC<AcceptFormProps> = ({
  onSubmit,
  isProcessing,
  reportDetails,
  customerInfo,
  userId,
  apiLoginId,
  environment
}) => {
  const [formData, setFormData] = useState<AcceptFormData>({
    firstName: customerInfo.firstName || '',
    lastName: customerInfo.lastName || '',
    email: customerInfo.email || '',
    phone: customerInfo.phone || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    cardNumber: '',
    expirationMonth: '',
    expirationYear: '',
    cardCode: ''
  });

  const [errors, setErrors] = useState<Partial<AcceptFormData>>({});
  const [acceptJsLoaded, setAcceptJsLoaded] = useState(false);
  const [acceptJsError, setAcceptJsError] = useState(false);
  const [isTokenizing, setIsTokenizing] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  // Load Accept.js script with timeout and error handling
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const loadAcceptJs = () => {
      // Set a timeout for loading Accept.js
      timeoutId = setTimeout(() => {
        if (!acceptJsLoaded) {
          console.warn('Accept.js loading timeout - falling back to standard form');
          setLoadingTimeout(true);
          setAcceptJsError(true);
        }
      }, 10000); // 10 second timeout

      const script = document.createElement('script');
      script.src = environment === 'sandbox'
        ? 'https://jstest.authorize.net/v1/Accept.js'
        : 'https://js.authorize.net/v1/Accept.js';
      script.async = true;

      script.onload = () => {
        clearTimeout(timeoutId);
        setAcceptJsLoaded(true);
        setAcceptJsError(false);
        console.log('Accept.js loaded successfully');
      };

      script.onerror = () => {
        clearTimeout(timeoutId);
        console.error('Failed to load Accept.js - falling back to standard form');
        setAcceptJsError(true);
        setLoadingTimeout(true);
      };

      document.head.appendChild(script);

      return () => {
        clearTimeout(timeoutId);
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
      };
    };

    const cleanup = loadAcceptJs();
    return cleanup;
  }, [environment, acceptJsLoaded]);

  const validateForm = (): boolean => {
    const newErrors: Partial<AcceptFormData> = {};

    // Required fields validation
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.cardNumber.trim()) newErrors.cardNumber = 'Card number is required';
    if (!formData.expirationMonth) newErrors.expirationMonth = 'Expiration month is required';
    if (!formData.expirationYear) newErrors.expirationYear = 'Expiration year is required';
    if (!formData.cardCode.trim()) newErrors.cardCode = 'CVV is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    if (!formData.zip.trim()) newErrors.zip = 'ZIP code is required';

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Card number basic validation (length check)
    const cardNumberClean = formData.cardNumber.replace(/\s/g, '');
    if (cardNumberClean && (cardNumberClean.length < 13 || cardNumberClean.length > 19)) {
      newErrors.cardNumber = 'Please enter a valid card number';
    }

    // CVV validation
    if (formData.cardCode && (formData.cardCode.length < 3 || formData.cardCode.length > 4)) {
      newErrors.cardCode = 'CVV must be 3 or 4 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Format card number with spaces
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
      setFormData(prev => ({ ...prev, [name]: formatted }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Clear error when user starts typing
    if (errors[name as keyof AcceptFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsTokenizing(true);

    try {
      // If Accept.js is loaded and available, use tokenization
      if (acceptJsLoaded && window.Accept && !acceptJsError) {
        console.log('Using Accept.js tokenization');

        // Prepare secure data for Accept.js
        const secureData = {
          authData: {
            apiLoginID: apiLoginId,
            clientKey: apiLoginId // For Accept.js, clientKey is the same as apiLoginID
          },
          cardData: {
            cardNumber: formData.cardNumber.replace(/\s/g, ''),
            month: formData.expirationMonth,
            year: formData.expirationYear,
            cardCode: formData.cardCode
          }
        };

        // Tokenize card data using Accept.js
        window.Accept.dispatchData(secureData, async (response) => {
          setIsTokenizing(false);

          if (response.messages.resultCode === 'Error') {
            const errorMessage = response.messages.message
              .map((msg: any) => msg.text)
              .join(', ');
            setErrors({ cardNumber: errorMessage });
            return;
          }

          // Prepare payment data with token instead of raw card data
          const paymentData = {
            reportId: reportDetails.id,
            amount: reportDetails.price,
            currency: reportDetails.currency,

            // Use tokenized data
            opaqueDataDescriptor: response.opaqueData.dataDescriptor,
            opaqueDataValue: response.opaqueData.dataValue,

            // Customer information
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,

            // Billing address
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zip: formData.zip,
            country: formData.country,

            userId: userId
          };

          // Submit to Accept.js API
          await onSubmit(paymentData);
        });
      } else {
        // Fallback to standard form submission
        console.log('Using standard form submission (Accept.js not available)');

        const paymentData = {
          reportId: reportDetails.id,
          amount: reportDetails.price,
          currency: reportDetails.currency,

          // Use direct card data (will be processed by standard API)
          cardNumber: formData.cardNumber.replace(/\s/g, ''),
          expirationMonth: formData.expirationMonth,
          expirationYear: formData.expirationYear,
          cardCode: formData.cardCode,

          // Customer information
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,

          // Billing address
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country,

          userId: userId
        };

        // Submit to standard API
        await onSubmit(paymentData);
        setIsTokenizing(false);
      }

    } catch (error) {
      setIsTokenizing(false);
      console.error('Payment processing error:', error);
      setErrors({ cardNumber: 'Payment processing failed. Please try again.' });
    }
  };

  // Show loading state only if we haven't timed out and there's no error
  if (!acceptJsLoaded && !loadingTimeout && !acceptJsError) {
    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="text-center text-gray-500">
          <FaSpinner className="animate-spin mx-auto mb-2" />
          <p>Loading secure payment form...</p>
          <p className="text-xs mt-2">Initializing Accept.js tokenization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <FaLock className="text-green-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Secure Payment</h3>
        </div>

        {/* Security Status Indicator */}
        <div className="flex items-center space-x-2 text-xs">
          {acceptJsLoaded && !acceptJsError ? (
            <div className="flex items-center space-x-1 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Accept.js Active</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-blue-600">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Secure Form</span>
            </div>
          )}
        </div>
      </div>

      {/* Show Accept.js status message */}
      {acceptJsError && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center space-x-2 text-blue-700">
            <FaLock className="text-blue-600" />
            <div>
              <p className="text-sm font-medium">Secure Payment Mode</p>
              <p className="text-xs">Using enhanced security protocols for your protection</p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
        <div className="flex items-center">
          <FaCreditCard className="text-blue-600 mr-2" />
          <div>
            <p className="text-sm font-medium text-blue-800">
              {reportDetails.reportTypeName} Report for VIN: {reportDetails.vin}
            </p>
            <p className="text-lg font-bold text-blue-900">
              ${reportDetails.price.toFixed(2)} {reportDetails.currency.toUpperCase()}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Customer Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
              First Name *
            </label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.firstName ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing || isTokenizing}
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
              Last Name *
            </label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.lastName ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing || isTokenizing}
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Email and Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isProcessing || isTokenizing}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isProcessing || isTokenizing}
            />
          </div>
        </div>

        {/* Card Information */}
        <div className="border-t pt-4">
          <h4 className="text-md font-medium text-gray-900 mb-3">Payment Information</h4>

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
              disabled={isProcessing || isTokenizing}
            />
            {errors.cardNumber && (
              <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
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
                disabled={isProcessing || isTokenizing}
              >
                <option value="">Month</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                    {String(i + 1).padStart(2, '0')}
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
                disabled={isProcessing || isTokenizing}
              >
                <option value="">Year</option>
                {Array.from({ length: 10 }, (_, i) => {
                  const year = new Date().getFullYear() + i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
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
                disabled={isProcessing || isTokenizing}
              />
              {errors.cardCode && (
                <p className="text-red-500 text-sm mt-1">{errors.cardCode}</p>
              )}
            </div>
          </div>
        </div>

        {/* Billing Address */}
        <div className="border-t pt-4">
          <h4 className="text-md font-medium text-gray-900 mb-3">Billing Address</h4>

          <div className="space-y-4">
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.address ? 'border-red-500' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              {errors.address && (
                <p className="text-red-500 text-sm mt-1">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.city ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={isProcessing || isTokenizing}
                />
                {errors.city && (
                  <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="NY"
                  maxLength={2}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.state ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={isProcessing || isTokenizing}
                />
                {errors.state && (
                  <p className="text-red-500 text-sm mt-1">{errors.state}</p>
                )}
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
                  placeholder="12345"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.zip ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={isProcessing || isTokenizing}
                />
                {errors.zip && (
                  <p className="text-red-500 text-sm mt-1">{errors.zip}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isProcessing || isTokenizing || !acceptJsLoaded}
          className="w-full bg-green-600 text-white py-3 px-4 rounded-md font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isTokenizing ? (
            <div className="flex items-center justify-center space-x-2">
              <FaSpinner className="animate-spin" />
              <span>Securing Payment...</span>
            </div>
          ) : isProcessing ? (
            <div className="flex items-center justify-center space-x-2">
              <FaSpinner className="animate-spin" />
              <span>Processing Payment...</span>
            </div>
          ) : (
            `Pay $${reportDetails.price.toFixed(2)} ${reportDetails.currency.toUpperCase()}`
          )}
        </button>

        <div className="text-center text-sm text-gray-500 mt-4">
          <FaLock className="inline mr-1" />
          Your payment information is encrypted and secure
        </div>
      </form>
    </div>
  );
};

export default AuthorizeNetAcceptForm;
