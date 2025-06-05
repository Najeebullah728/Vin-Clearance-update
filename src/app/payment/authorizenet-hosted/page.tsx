'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaSpinner, FaShieldAlt, FaLock, FaCreditCard, FaArrowLeft } from 'react-icons/fa';

/**
 * Hosted Payment Page Content
 */
const HostedPaymentContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [reportDetails, setReportDetails] = useState<any>(null);
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Get parameters from URL
  const reportId = searchParams.get('reportId');
  const customerInfoParam = searchParams.get('customerInfo');

  useEffect(() => {
    const loadPaymentData = async () => {
      try {
        console.log('Loading payment data:', { reportId, customerInfoParam });

        if (!reportId) {
          setError('Report ID is required');
          setLoading(false);
          return;
        }

        // Parse customer info from URL parameter
        let parsedCustomerInfo = null;
        if (customerInfoParam) {
          try {
            parsedCustomerInfo = JSON.parse(decodeURIComponent(customerInfoParam));
            setCustomerInfo(parsedCustomerInfo);
          } catch (e) {
            console.error('Failed to parse customer info:', e);
          }
        }

        // Create report details from customer data
        const reportDetailsFromCustomer = {
          id: parseInt(reportId),
          price: parsedCustomerInfo?.price || 49.30,
          currency: parsedCustomerInfo?.currency || 'USD',
          vin: parsedCustomerInfo?.vin || 'DEMO123456789',
          reportTypeName: parsedCustomerInfo?.reportTypeName || 'Comprehensive Vehicle Report'
        };
        setReportDetails(reportDetailsFromCustomer);
        setLoading(false);

      } catch (err) {
        console.error('Error loading payment data:', err);
        setError(`Failed to load payment information: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setLoading(false);
      }
    };

    loadPaymentData();
  }, [reportId, customerInfoParam]);

  const handleCreateHostedSession = async () => {
    if (!reportDetails || !customerInfo) return;

    setIsCreatingSession(true);
    setError('');

    try {
      console.log('Creating Authorize.Net hosted payment session...');

      const response = await fetch('/api/authorizenet/create-hosted-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportId: reportDetails.id,
          amount: reportDetails.price,
          currency: reportDetails.currency,
          firstName: customerInfo.firstName,
          lastName: customerInfo.lastName,
          email: customerInfo.email,
          phone: customerInfo.phone,
          userId: 1
        }),
      });

      const result = await response.json();

      if (result.success) {
        console.log('Hosted session created, redirecting to Authorize.Net...');
        console.log('Token:', result.data.token);
        console.log('URL:', result.data.hostedPaymentUrl);

        // Create a form to POST to Authorize.Net's hosted payment page
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = result.data.hostedPaymentUrl;
        form.target = '_self'; // Ensure it opens in the same window

        const tokenInput = document.createElement('input');
        tokenInput.type = 'hidden';
        tokenInput.name = 'token';
        tokenInput.value = result.data.token;

        form.appendChild(tokenInput);
        document.body.appendChild(form);

        console.log('Form created, submitting...');
        console.log('Form action:', form.action);
        console.log('Token input value length:', tokenInput.value.length);

        // Submit the form to redirect to Authorize.Net
        form.submit();

      } else {
        console.error('Failed to create hosted session:', result);
        setError(result.error || 'Failed to create payment session');
        setIsCreatingSession(false);
      }
    } catch (err) {
      console.error('Hosted session creation error:', err);
      setError('An unexpected error occurred. Please try again.');
      setIsCreatingSession(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading payment information...</p>
        </div>
      </div>
    );
  }

  if (error && !reportDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => router.back()}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FaShieldAlt className="text-green-600 text-3xl mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Authorize.Net Checkout</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            You will be redirected to Authorize.Net's secure hosted checkout page with full accessibility features (WCAG 2.1 AA compliant) to complete your payment.
          </p>

          {/* Enhanced Experience Notice */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg max-w-2xl mx-auto">
            <div className="flex items-center justify-center space-x-2 text-blue-800 mb-2">
              <FaShieldAlt className="text-blue-600" />
              <span className="font-semibold">Enhanced Payment Experience Available</span>
            </div>
            <p className="text-blue-700 text-sm">
              For a better branded experience with VIN Clearance styling, try our enhanced payment page below.
            </p>
          </div>
        </div>

        {/* Security Features */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <div className="flex items-center mb-4">
            <FaLock className="text-green-600 mr-2" />
            <h3 className="text-lg font-semibold text-green-900">Hosted by Authorize.Net</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center">
              <FaCreditCard className="text-green-600 mr-2" />
              <span className="text-green-800">Authorize.Net's Own Checkout</span>
            </div>
            <div className="flex items-center">
              <FaShieldAlt className="text-green-600 mr-2" />
              <span className="text-green-800">PCI DSS Level 1 Compliant</span>
            </div>
            <div className="flex items-center">
              <FaLock className="text-green-600 mr-2" />
              <span className="text-green-800">256-bit SSL Encryption</span>
            </div>
            <div className="flex items-center">
              <FaShieldAlt className="text-green-600 mr-2" />
              <span className="text-green-800">Fraud Protection</span>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

          {reportDetails && (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Report Type:</span>
                <span className="font-medium">{reportDetails.reportTypeName}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">VIN:</span>
                <span className="font-mono text-sm">{reportDetails.vin}</span>
              </div>

              {customerInfo && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer:</span>
                  <span className="font-medium">{customerInfo.firstName} {customerInfo.lastName}</span>
                </div>
              )}

              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span className="text-green-600">
                    ${reportDetails.price.toFixed(2)} {reportDetails.currency.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <div className="text-red-500 mr-3">⚠️</div>
              <div>
                <h4 className="text-red-800 font-medium">Payment Error</h4>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => {
              // Redirect to enhanced VIN Clearance branded payment experience
              if (reportDetails && customerInfo) {
                const params = new URLSearchParams({
                  reportId: reportDetails.id.toString(),
                  vin: reportDetails.vin,
                  reportType: reportDetails.reportTypeName,
                  price: reportDetails.price.toString(),
                  firstName: customerInfo.firstName,
                  lastName: customerInfo.lastName,
                  email: customerInfo.email,
                  phone: customerInfo.phone || ''
                });
                router.push(`/payment/authorizenet-iframe?${params.toString()}`);
              }
            }}
            disabled={!reportDetails || !customerInfo}
            className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-medium text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Continue to VIN Clearance Secure Payment
          </button>

          {/* Legacy Authorize.Net Hosted Option */}
          <button
            onClick={handleCreateHostedSession}
            disabled={isCreatingSession || !reportDetails || !customerInfo}
            className="w-full bg-gray-500 text-white py-3 px-6 rounded-lg font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {isCreatingSession ? (
              <div className="flex items-center justify-center space-x-2">
                <FaSpinner className="animate-spin" />
                <span>Redirecting to Authorize.Net...</span>
              </div>
            ) : (
              `Alternative: Generic Authorize.Net Checkout`
            )}
          </button>

          <button
            onClick={() => router.back()}
            disabled={isCreatingSession}
            className="w-full bg-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-400 transition-colors"
          >
            <FaArrowLeft className="inline mr-2" />
            Back to Report Details
          </button>
        </div>

        {/* Enhanced Payment Method */}
        <div className="mt-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">Recommended: Enhanced payment experience with VIN Clearance branding</p>
            <button
              onClick={() => {
                if (reportDetails && customerInfo) {
                  const params = new URLSearchParams({
                    reportId: reportDetails.id.toString(),
                    vin: reportDetails.vin,
                    reportType: reportDetails.reportTypeName,
                    price: reportDetails.price.toString(),
                    firstName: customerInfo.firstName,
                    lastName: customerInfo.lastName,
                    email: customerInfo.email,
                    phone: customerInfo.phone || ''
                  });
                  router.push(`/payment/authorizenet-iframe?${params.toString()}`);
                }
              }}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <div className="flex items-center justify-center space-x-2">
                <FaShieldAlt />
                <span>Use Enhanced Branded Payment Form</span>
              </div>
            </button>
            <p className="text-xs text-gray-500 mt-2">Same security, better experience</p>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-8 mb-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">Or use standard Authorize.Net page</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            You will be redirected to Authorize.Net's secure payment page with full accessibility features.
            After successful payment, you'll be redirected to <strong>vinclearance.com/thank-you</strong> to access your report.
          </p>
        </div>
      </div>
    </div>
  );
};

const AuthorizeNetHostedPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HostedPaymentContent />
    </Suspense>
  );
};

export default AuthorizeNetHostedPage;
