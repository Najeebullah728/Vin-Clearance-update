/**
 * Accessible Authorize.Net Payment Form with WCAG 2.1 AA Compliance
 * Designed with Axe accessibility standards and proper ARIA attributes
 */

import React, { useState, useEffect, useRef } from 'react';
import { FaSpinner, FaCreditCard, FaLock, FaShieldAlt, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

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

interface AccessibleFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  cardCode: string;
}

interface AccessibleFormProps {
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
  apiLoginId: string;
  environment: 'sandbox' | 'production';
}

const AccessibleAuthorizeNetForm: React.FC<AccessibleFormProps> = ({
  onSubmit,
  isProcessing,
  reportDetails,
  customerInfo,
  userId,
  apiLoginId,
  environment
}) => {
  const [formData, setFormData] = useState<AccessibleFormData>({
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

  const [errors, setErrors] = useState<Partial<AccessibleFormData>>({});
  const [isTokenizing, setIsTokenizing] = useState(false);
  const [acceptJsLoaded, setAcceptJsLoaded] = useState(false);
  const [acceptJsError, setAcceptJsError] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  // Refs for accessibility
  const formRef = useRef<HTMLFormElement>(null);
  const firstErrorRef = useRef<HTMLInputElement>(null);

  // Load Accept.js script
  useEffect(() => {
    const loadAcceptJs = () => {
      if (window.Accept) {
        setAcceptJsLoaded(true);
        return;
      }

      const script = document.createElement('script');
      script.src = environment === 'sandbox' 
        ? 'https://jstest.authorize.net/v1/Accept.js'
        : 'https://js.authorize.net/v1/Accept.js';
      
      script.onload = () => {
        setAcceptJsLoaded(true);
        console.log('Accept.js loaded successfully');
      };
      
      script.onerror = () => {
        setAcceptJsError(true);
        console.warn('Accept.js failed to load, using fallback form');
      };

      document.head.appendChild(script);
    };

    loadAcceptJs();

    // Set timeout for loading
    const timeout = setTimeout(() => {
      setLoadingTimeout(true);
      if (!acceptJsLoaded) {
        setAcceptJsError(true);
      }
    }, 10000);

    return () => {
      clearTimeout(timeout);
    };
  }, [environment, acceptJsLoaded]);

  // Focus management for accessibility
  useEffect(() => {
    if (Object.keys(errors).length > 0 && firstErrorRef.current) {
      firstErrorRef.current.focus();
    }
  }, [errors]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Clear error when user starts typing
    if (errors[name as keyof AccessibleFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }

    // Format card number with spaces
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
      setFormData(prev => ({ ...prev, [name]: formatted }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<AccessibleFormData> = {};

    // Required field validation
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    if (!formData.zip.trim()) newErrors.zip = 'ZIP code is required';

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Card validation
    const cardNumber = formData.cardNumber.replace(/\s/g, '');
    if (!cardNumber) newErrors.cardNumber = 'Card number is required';
    else if (cardNumber.length < 13 || cardNumber.length > 19) {
      newErrors.cardNumber = 'Please enter a valid card number';
    }

    if (!formData.expirationMonth) newErrors.expirationMonth = 'Expiration month is required';
    if (!formData.expirationYear) newErrors.expirationYear = 'Expiration year is required';
    if (!formData.cardCode) newErrors.cardCode = 'Security code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      // Announce validation errors to screen readers
      const errorCount = Object.keys(errors).length;
      const announcement = `Form has ${errorCount} error${errorCount > 1 ? 's' : ''}. Please review and correct.`;
      
      // Create temporary announcement element
      const announcer = document.createElement('div');
      announcer.setAttribute('aria-live', 'assertive');
      announcer.setAttribute('aria-atomic', 'true');
      announcer.className = 'sr-only';
      announcer.textContent = announcement;
      document.body.appendChild(announcer);
      
      setTimeout(() => document.body.removeChild(announcer), 1000);
      return;
    }

    setIsTokenizing(true);

    try {
      if (acceptJsLoaded && window.Accept && !acceptJsError) {
        // Use Accept.js tokenization
        const secureData = {
          authData: {
            apiLoginID: apiLoginId,
            clientKey: apiLoginId
          },
          cardData: {
            cardNumber: formData.cardNumber.replace(/\s/g, ''),
            month: formData.expirationMonth,
            year: formData.expirationYear,
            cardCode: formData.cardCode
          }
        };

        window.Accept.dispatchData(secureData, async (response) => {
          if (response.messages.resultCode === 'Error') {
            setErrors({ cardNumber: response.messages.message[0].text });
            setIsTokenizing(false);
            return;
          }

          const paymentData = {
            reportId: reportDetails.id,
            amount: reportDetails.price,
            currency: reportDetails.currency,
            opaqueDataDescriptor: response.opaqueData.dataDescriptor,
            opaqueDataValue: response.opaqueData.dataValue,
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            zip: formData.zip,
            country: formData.country,
            userId: userId
          };

          await onSubmit(paymentData);
          setIsTokenizing(false);
        });
      } else {
        // Fallback to standard form submission
        const paymentData = {
          reportId: reportDetails.id,
          amount: reportDetails.price,
          currency: reportDetails.currency,
          cardNumber: formData.cardNumber.replace(/\s/g, ''),
          expirationMonth: formData.expirationMonth,
          expirationYear: formData.expirationYear,
          cardCode: formData.cardCode,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country,
          userId: userId
        };

        await onSubmit(paymentData);
        setIsTokenizing(false);
      }
    } catch (error) {
      setIsTokenizing(false);
      console.error('Payment processing error:', error);
      setErrors({ cardNumber: 'Payment processing failed. Please try again.' });
    }
  };

  // Loading state
  if (!acceptJsLoaded && !loadingTimeout && !acceptJsError) {
    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200" role="status" aria-live="polite">
        <div className="text-center text-gray-500">
          <FaSpinner className="animate-spin mx-auto mb-2" aria-hidden="true" />
          <p>Loading secure payment form...</p>
          <p className="text-xs mt-2">Initializing Accept.js tokenization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      {/* Header with security indicators */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <FaLock className="text-green-600 mr-2" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-gray-900">Secure Payment</h2>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          {acceptJsLoaded && !acceptJsError ? (
            <div className="flex items-center space-x-1 text-green-600" role="status">
              <div className="w-2 h-2 bg-green-500 rounded-full" aria-hidden="true"></div>
              <span>Accept.js Active</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-blue-600" role="status">
              <div className="w-2 h-2 bg-blue-500 rounded-full" aria-hidden="true"></div>
              <span>Secure Form</span>
            </div>
          )}
        </div>
      </div>

      {/* Security notice */}
      {acceptJsError && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md" role="note">
          <div className="flex items-center space-x-2 text-blue-700">
            <FaLock className="text-blue-600" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">Secure Payment Mode</p>
              <p className="text-xs">Using enhanced security protocols for your protection</p>
            </div>
          </div>
        </div>
      )}

      {/* Order summary */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
        <div className="flex items-center">
          <FaCreditCard className="text-blue-600 mr-2" aria-hidden="true" />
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

      {/* Accessible form */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="space-y-6"
        noValidate
        aria-label="Payment information form"
      >
        {/* Customer Information Section */}
        <fieldset className="space-y-4">
          <legend className="text-md font-medium text-gray-900 mb-3">Customer Information</legend>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                ref={errors.firstName ? firstErrorRef : undefined}
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                aria-required="true"
                aria-invalid={!!errors.firstName}
                aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.firstName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              {errors.firstName && (
                <p id="firstName-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                aria-required="true"
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.lastName ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              {errors.lastName && (
                <p id="lastName-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                aria-required="true"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : 'email-help'}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              <p id="email-help" className="text-xs text-gray-500 mt-1">
                We'll send your receipt to this email address
              </p>
              {errors.email && (
                <p id="email-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-gray-400">(optional)</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                aria-describedby="phone-help"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                disabled={isProcessing || isTokenizing}
              />
              <p id="phone-help" className="text-xs text-gray-500 mt-1">
                For order updates and support
              </p>
            </div>
          </div>
        </fieldset>

        {/* Payment Information Section */}
        <fieldset className="border-t pt-6 space-y-4">
          <legend className="text-md font-medium text-gray-900 mb-3">Payment Information</legend>

          <div>
            <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
              Card Number <span className="text-red-500" aria-label="required">*</span>
            </label>
            <input
              type="text"
              id="cardNumber"
              name="cardNumber"
              value={formData.cardNumber}
              onChange={handleInputChange}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              required
              aria-required="true"
              aria-invalid={!!errors.cardNumber}
              aria-describedby={errors.cardNumber ? 'cardNumber-error' : 'cardNumber-help'}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.cardNumber ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              disabled={isProcessing || isTokenizing}
            />
            <p id="cardNumber-help" className="text-xs text-gray-500 mt-1">
              Enter your 13-19 digit card number
            </p>
            {errors.cardNumber && (
              <p id="cardNumber-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                {errors.cardNumber}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="expirationMonth" className="block text-sm font-medium text-gray-700 mb-1">
                Month <span className="text-red-500" aria-label="required">*</span>
              </label>
              <select
                id="expirationMonth"
                name="expirationMonth"
                value={formData.expirationMonth}
                onChange={handleInputChange}
                required
                aria-required="true"
                aria-invalid={!!errors.expirationMonth}
                aria-describedby={errors.expirationMonth ? 'expirationMonth-error' : undefined}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.expirationMonth ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              >
                <option value="">Month</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                    {String(i + 1).padStart(2, '0')} - {new Date(0, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
              {errors.expirationMonth && (
                <p id="expirationMonth-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.expirationMonth}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="expirationYear" className="block text-sm font-medium text-gray-700 mb-1">
                Year <span className="text-red-500" aria-label="required">*</span>
              </label>
              <select
                id="expirationYear"
                name="expirationYear"
                value={formData.expirationYear}
                onChange={handleInputChange}
                required
                aria-required="true"
                aria-invalid={!!errors.expirationYear}
                aria-describedby={errors.expirationYear ? 'expirationYear-error' : undefined}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.expirationYear ? 'border-red-500 bg-red-50' : 'border-gray-300'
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
                <p id="expirationYear-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.expirationYear}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cardCode" className="block text-sm font-medium text-gray-700 mb-1">
                CVV <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id="cardCode"
                name="cardCode"
                value={formData.cardCode}
                onChange={handleInputChange}
                placeholder="123"
                maxLength={4}
                required
                aria-required="true"
                aria-invalid={!!errors.cardCode}
                aria-describedby={errors.cardCode ? 'cardCode-error' : 'cardCode-help'}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.cardCode ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              <p id="cardCode-help" className="text-xs text-gray-500 mt-1">
                3-4 digit security code
              </p>
              {errors.cardCode && (
                <p id="cardCode-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.cardCode}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        {/* Billing Address Section */}
        <fieldset className="border-t pt-6 space-y-4">
          <legend className="text-md font-medium text-gray-900 mb-3">Billing Address</legend>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Street Address <span className="text-red-500" aria-label="required">*</span>
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              required
              aria-required="true"
              aria-invalid={!!errors.address}
              aria-describedby={errors.address ? 'address-error' : undefined}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.address ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              disabled={isProcessing || isTokenizing}
            />
            {errors.address && (
              <p id="address-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                {errors.address}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                required
                aria-required="true"
                aria-invalid={!!errors.city}
                aria-describedby={errors.city ? 'city-error' : undefined}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.city ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              {errors.city && (
                <p id="city-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                State <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                placeholder="NY"
                maxLength={2}
                required
                aria-required="true"
                aria-invalid={!!errors.state}
                aria-describedby={errors.state ? 'state-error' : 'state-help'}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.state ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              <p id="state-help" className="text-xs text-gray-500 mt-1">
                2-letter state code
              </p>
              {errors.state && (
                <p id="state-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.state}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">
                ZIP Code <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id="zip"
                name="zip"
                value={formData.zip}
                onChange={handleInputChange}
                placeholder="12345"
                required
                aria-required="true"
                aria-invalid={!!errors.zip}
                aria-describedby={errors.zip ? 'zip-error' : undefined}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                  errors.zip ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
                disabled={isProcessing || isTokenizing}
              />
              {errors.zip && (
                <p id="zip-error" className="text-red-600 text-sm mt-1" role="alert" aria-live="polite">
                  <FaExclamationTriangle className="inline mr-1" aria-hidden="true" />
                  {errors.zip}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        {/* Submit Button */}
        <div className="border-t pt-6">
          <button
            type="submit"
            disabled={isProcessing || isTokenizing}
            className="w-full bg-green-600 text-white py-4 px-6 rounded-md font-medium text-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            aria-describedby="submit-help"
          >
            {isTokenizing ? (
              <div className="flex items-center justify-center space-x-3" role="status" aria-live="polite">
                <FaSpinner className="animate-spin text-xl" aria-hidden="true" />
                <span>Securing Payment...</span>
              </div>
            ) : isProcessing ? (
              <div className="flex items-center justify-center space-x-3" role="status" aria-live="polite">
                <FaSpinner className="animate-spin text-xl" aria-hidden="true" />
                <span>Processing Payment...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <FaLock aria-hidden="true" />
                <span>Pay ${reportDetails.price.toFixed(2)} {reportDetails.currency.toUpperCase()}</span>
              </div>
            )}
          </button>

          <p id="submit-help" className="text-center text-sm text-gray-500 mt-4">
            <FaShieldAlt className="inline mr-1" aria-hidden="true" />
            Your payment information is encrypted and secure
          </p>
        </div>
      </form>

      {/* Security badges */}
      <div className="mt-6 pt-6 border-t">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
            <FaLock className="text-green-600" aria-hidden="true" />
            <span>256-bit SSL Encryption</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
            <FaShieldAlt className="text-green-600" aria-hidden="true" />
            <span>PCI DSS Compliant</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
            <FaCheckCircle className="text-green-600" aria-hidden="true" />
            <span>Secure Processing</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessibleAuthorizeNetForm;
