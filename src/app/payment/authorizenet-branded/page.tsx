'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { FaSpinner, FaArrowLeft, FaLock, FaShieldAlt, FaCreditCard, FaCheckCircle } from 'react-icons/fa';
import Head from 'next/head';

interface ReportDetails {
  id: number;
  vin: string;
  reportTypeName: string;
  price: number;
  currency: string;
}

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

interface PaymentFormData {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
}

const BrandedPaymentContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [reportDetails, setReportDetails] = useState<ReportDetails | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<PaymentFormData>({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: ''
  });

  useEffect(() => {
    // Get data from URL parameters
    const reportId = searchParams.get('reportId');
    const vin = searchParams.get('vin');
    const reportType = searchParams.get('reportType');
    const price = searchParams.get('price');
    const firstName = searchParams.get('firstName');
    const lastName = searchParams.get('lastName');
    const email = searchParams.get('email');
    const phone = searchParams.get('phone');

    if (reportId && vin && reportType && price && firstName && lastName && email) {
      setReportDetails({
        id: parseInt(reportId),
        vin,
        reportTypeName: reportType,
        price: parseFloat(price),
        currency: 'USD'
      });

      setCustomerInfo({
        firstName,
        lastName,
        email,
        phone: phone || ''
      });

      // Pre-fill form with customer info
      setFormData(prev => ({
        ...prev,
        firstName,
        lastName,
        phone: phone || ''
      }));
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Format card number with spaces
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
      setFormData(prev => ({ ...prev, [name]: formatted }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails || !customerInfo) return;

    setIsProcessing(true);
    setError('');

    try {
      // Prepare payment data for Accept.js processing
      const paymentData = {
        reportId: reportDetails.id,
        amount: reportDetails.price,
        currency: reportDetails.currency,
        cardNumber: formData.cardNumber.replace(/\s/g, ''),
        expiryMonth: formData.expiryMonth,
        expiryYear: formData.expiryYear,
        cvv: formData.cvv,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: customerInfo.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        userId: 1
      };

      console.log('Processing VIN Clearance branded payment...');

      const response = await fetch('/api/authorizenet/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      const result = await response.json();

      if (result.success) {
        console.log('Payment successful:', result.data);
        router.push(`/payment/success?paymentId=${result.data.paymentId}&transactionId=${result.data.transactionId}`);
      } else {
        console.error('Payment failed:', result);
        setError(result.error || 'Payment processing failed');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!reportDetails || !customerInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading payment information...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <link rel="stylesheet" href="/styles/vin-clearance-payment.css" />
        <title>VIN Clearance - Secure Payment</title>
        <meta name="description" content="Complete your VIN report purchase securely on VIN Clearance with Authorize.Net processing" />
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        {/* VIN Clearance Header */}
        <div className="bg-white shadow-lg border-b border-gray-200">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <h1 className="text-3xl font-bold vin-logo-text">
                  VIN Clearance
                </h1>
                <div className="flex items-center space-x-2 text-green-600">
                  <FaCheckCircle className="text-lg" />
                  <span className="text-sm font-semibold">Secure Payment on VIN Clearance</span>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <FaShieldAlt className="text-green-600" />
                  <span>256-bit SSL</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaLock className="text-green-600" />
                  <span>PCI Compliant</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="order-summary bg-white p-6 rounded-xl shadow-lg border border-gray-200 sticky top-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FaCreditCard className="mr-2 text-blue-600" />
                    Order Summary
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">{reportDetails.reportTypeName}</p>
                          <p className="text-sm text-gray-600">VIN: {reportDetails.vin}</p>
                        </div>
                        <p className="font-semibold text-gray-900">${reportDetails.price.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span>Total</span>
                      <span className="text-blue-600">${reportDetails.price.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="trust-indicator mt-6">
                    <div className="flex items-center space-x-2 text-green-700">
                      <FaShieldAlt className="trust-indicator-icon" />
                      <span className="trust-indicator-text">100% VIN Clearance Branded</span>
                    </div>
                    <p className="trust-indicator-subtext">
                      Complete your payment entirely on VIN Clearance. No redirects to external payment pages. Powered by Authorize.Net security.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Form */}
              <div className="lg:col-span-2">
                <div className="payment-form-enhanced bg-white p-8 rounded-xl shadow-lg border border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">VIN Clearance Secure Payment</h2>
                  
                  <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-blue-800 text-sm">
                      <strong>Customer:</strong> {customerInfo.firstName} {customerInfo.lastName} ({customerInfo.email})
                    </p>
                  </div>

                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800 text-sm">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Card Information */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <FaCreditCard className="mr-2 text-blue-600" />
                        Card Information
                      </h3>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Card Number
                        </label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          required
                          className="form-input-enhanced w-full"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Month
                          </label>
                          <select
                            name="expiryMonth"
                            value={formData.expiryMonth}
                            onChange={handleInputChange}
                            required
                            className="form-input-enhanced w-full"
                          >
                            <option value="">MM</option>
                            {Array.from({ length: 12 }, (_, i) => (
                              <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                                {String(i + 1).padStart(2, '0')}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Year
                          </label>
                          <select
                            name="expiryYear"
                            value={formData.expiryYear}
                            onChange={handleInputChange}
                            required
                            className="form-input-enhanced w-full"
                          >
                            <option value="">YYYY</option>
                            {Array.from({ length: 10 }, (_, i) => (
                              <option key={i} value={String(new Date().getFullYear() + i)}>
                                {new Date().getFullYear() + i}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            CVV
                          </label>
                          <input
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleInputChange}
                            placeholder="123"
                            maxLength={4}
                            required
                            className="form-input-enhanced w-full"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Billing Address */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <FaCheckCircle className="mr-2 text-blue-600" />
                        Billing Address
                      </h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            First Name
                          </label>
                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            required
                            className="form-input-enhanced w-full"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Last Name
                          </label>
                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            required
                            className="form-input-enhanced w-full"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Street Address
                        </label>
                        <input
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="123 Main Street"
                          required
                          className="form-input-enhanced w-full"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            City
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            required
                            className="form-input-enhanced w-full"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            State
                          </label>
                          <input
                            type="text"
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            placeholder="CA"
                            maxLength={2}
                            required
                            className="form-input-enhanced w-full"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            ZIP Code
                          </label>
                          <input
                            type="text"
                            name="zipCode"
                            value={formData.zipCode}
                            onChange={handleInputChange}
                            placeholder="12345"
                            required
                            className="form-input-enhanced w-full"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="(555) 123-4567"
                          className="form-input-enhanced w-full"
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-6">
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="btn-primary w-full py-4 px-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing ? (
                          <div className="flex items-center justify-center space-x-2">
                            <div className="loading-spinner"></div>
                            <span>Processing Payment...</span>
                          </div>
                        ) : (
                          `Complete Payment - $${reportDetails.price.toFixed(2)}`
                        )}
                      </button>
                      
                      <div className="text-center mt-4">
                        <button
                          type="button"
                          onClick={() => router.back()}
                          disabled={isProcessing}
                          className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors"
                        >
                          <FaArrowLeft className="mr-2" />
                          Back to Report Details
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const BrandedPaymentPage = () => {
  return (
    <Suspense fallback={<div>Loading VIN Clearance payment...</div>}>
      <BrandedPaymentContent />
    </Suspense>
  );
};

export default BrandedPaymentPage;
