'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthorizeNetAcceptForm from '@/components/payment/AuthorizeNetAcceptForm';
import { FaShieldAlt, FaLock, FaCreditCard } from 'react-icons/fa';

/**
 * Loading component for Suspense boundary
 */
const LoadingComponent = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
      <p className="text-gray-600">Loading payment information...</p>
    </div>
  </div>
);

/**
 * Payment Page Content Component
 */
const PaymentPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [reportDetails, setReportDetails] = useState<any>(null);
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  const [userId, setUserId] = useState<number>(1); // Default user ID for demo
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Get parameters from URL
  const reportId = searchParams.get('reportId');
  const customerInfoParam = searchParams.get('customerInfo');

  useEffect(() => {
    const loadPaymentData = async () => {
      try {
        if (!reportId) {
          setError('Report ID is required');
          setLoading(false);
          return;
        }

        // Parse customer info from URL parameter
        if (customerInfoParam) {
          try {
            const parsedCustomerInfo = JSON.parse(decodeURIComponent(customerInfoParam));
            setCustomerInfo(parsedCustomerInfo);
          } catch (e) {
            console.error('Failed to parse customer info:', e);
            // Set default customer info if parsing fails
            setCustomerInfo({
              firstName: '',
              lastName: '',
              email: '',
              phone: ''
            });
          }
        } else {
          // Set default customer info if no parameter provided
          setCustomerInfo({
            firstName: '',
            lastName: '',
            email: '',
            phone: ''
          });
        }

        // Fetch report details (you would replace this with your actual API call)
        const mockReportDetails = {
          id: parseInt(reportId),
          price: 49.30,
          currency: 'USD',
          vin: 'DEMO123456789',
          reportTypeName: 'Comprehensive Vehicle Report'
        };

        setReportDetails(mockReportDetails);
        setLoading(false);

      } catch (err) {
        console.error('Error loading payment data:', err);
        setError('Failed to load payment information');
        setLoading(false);
      }
    };

    loadPaymentData();
  }, [reportId, customerInfoParam]);

  const handlePayment = async (paymentData: any) => {
    setIsProcessing(true);
    setError('');

    try {
      // Determine which API endpoint to use based on payment data
      const isAcceptJsPayment = !!(paymentData.opaqueDataDescriptor && paymentData.opaqueDataValue);
      const apiEndpoint = isAcceptJsPayment
        ? '/api/authorizenet/create-payment-accept'
        : '/api/authorizenet/create-payment';

      console.log('Processing secure payment:', {
        reportId: paymentData.reportId,
        amount: paymentData.amount,
        paymentType: isAcceptJsPayment ? 'Accept.js Tokenized' : 'Standard Form',
        endpoint: apiEndpoint
      });

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      const result = await response.json();

      if (result.success) {
        console.log('Payment successful:', result.data);

        // Redirect to thank-you page with payment details
        window.location.href = `https://vinclearance.com/thank-you?paymentId=${result.data.paymentId}&transactionId=${result.data.transactionId}&source=authorizenet`;
      } else {
        console.error('Payment failed:', result);
        setError(result.error || 'Payment processing failed');
      }
    } catch (err) {
      console.error('Payment processing error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FaShieldAlt className="text-green-600 text-3xl mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Secure Payment</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Complete your payment using our PCI-compliant secure payment form. 
            Your card information is encrypted and never stored on our servers.
          </p>
        </div>

        {/* Security Features */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="flex items-center mb-3">
            <FaLock className="text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-blue-900">Enhanced Security Features</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center">
              <FaCreditCard className="text-blue-600 mr-2" />
              <span className="text-blue-800">Accept.js Tokenization</span>
            </div>
            <div className="flex items-center">
              <FaShieldAlt className="text-blue-600 mr-2" />
              <span className="text-blue-800">PCI DSS Compliant</span>
            </div>
            <div className="flex items-center">
              <FaLock className="text-blue-600 mr-2" />
              <span className="text-blue-800">256-bit SSL Encryption</span>
            </div>
          </div>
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

        {/* Payment Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            {reportDetails && (
              <AuthorizeNetAcceptForm
                onSubmit={handlePayment}
                isProcessing={isProcessing}
                reportDetails={reportDetails}
                customerInfo={customerInfo || {
                  firstName: '',
                  lastName: '',
                  email: '',
                  phone: ''
                }}
                userId={userId}
                apiLoginId="22y7aWJD"
                environment="production"
              />
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg border border-gray-200 sticky top-8">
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

              <div className="mt-6 pt-6 border-t">
                <div className="text-xs text-gray-500 space-y-2">
                  <p>✓ Secure 256-bit SSL encryption</p>
                  <p>✓ PCI DSS Level 1 compliant</p>
                  <p>✓ No card data stored on our servers</p>
                  <p>✓ Instant report delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p>
            Powered by Authorize.Net • Secured with Accept.js • 
            <a href="#" className="text-green-600 hover:text-green-700 ml-1">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * Main page component with Suspense boundary
 */
const SecureAuthorizeNetPaymentPage = () => {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <PaymentPageContent />
    </Suspense>
  );
};

export default SecureAuthorizeNetPaymentPage;
