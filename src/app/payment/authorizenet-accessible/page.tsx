'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaShieldAlt, FaLock, FaCreditCard, FaSpinner, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import AccessibleAuthorizeNetForm from '@/components/payment/AccessibleAuthorizeNetForm';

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
  phone?: string;
}

/**
 * Loading component with accessibility features
 */
function LoadingComponent() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center" role="status" aria-live="polite">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4" aria-hidden="true"></div>
        <p className="text-gray-600">Loading accessible payment form...</p>
      </div>
    </div>
  );
}

/**
 * Main payment page content with accessibility features
 */
function AccessiblePaymentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [reportDetails, setReportDetails] = useState<ReportDetails | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Get URL parameters
  const reportId = searchParams.get('reportId');
  const customerInfoParam = searchParams.get('customerInfo');
  const userId = 1; // Mock user ID for demo

  useEffect(() => {
    const loadPaymentData = async () => {
      try {
        // Parse customer info from URL
        if (customerInfoParam) {
          const parsedCustomerInfo = JSON.parse(decodeURIComponent(customerInfoParam));
          setCustomerInfo(parsedCustomerInfo);
        }

        // Mock report details for demo
        const mockReportDetails: ReportDetails = {
          id: parseInt(reportId || '1'),
          vin: 'WBAFR7C50BC123456',
          reportTypeName: 'Comprehensive Vehicle History',
          price: 29.99,
          currency: 'USD'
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

      console.log('Processing accessible payment:', {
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

        // Announce success to screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'assertive');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = 'Payment successful! Redirecting to confirmation page.';
        document.body.appendChild(announcement);

        setTimeout(() => document.body.removeChild(announcement), 1000);

        // Redirect to thank-you page with payment details
        window.location.href = `https://vinclearance.com/thank-you?paymentId=${result.data.paymentId}&transactionId=${result.data.transactionId}&source=authorizenet-accessible`;
      } else {
        console.error('Payment failed:', result);
        setError(result.error || 'Payment processing failed');
        
        // Announce error to screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'assertive');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = `Payment failed: ${result.error || 'Payment processing failed'}`;
        document.body.appendChild(announcement);

        setTimeout(() => document.body.removeChild(announcement), 1000);
      }
    } catch (err) {
      console.error('Payment processing error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return <LoadingComponent />;
  }

  if (error && !reportDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full" role="alert">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4" aria-hidden="true">⚠️</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => router.back()}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
              aria-label="Go back to previous page"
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
      {/* Skip to main content link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-green-600 text-white px-4 py-2 rounded-md z-50">
        Skip to main content
      </a>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FaShieldAlt className="text-green-600 text-3xl mr-3" aria-hidden="true" />
            <h1 className="text-3xl font-bold text-gray-900">Accessible Secure Payment</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Complete your payment using our fully accessible, WCAG 2.1 AA compliant payment form. 
            Your card information is encrypted and never stored on our servers.
          </p>
        </header>

        {/* Accessibility features notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8" role="region" aria-labelledby="accessibility-features">
          <div className="flex items-center mb-3">
            <FaCheckCircle className="text-blue-600 mr-2" aria-hidden="true" />
            <h2 id="accessibility-features" className="text-lg font-semibold text-blue-900">Accessibility Features</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center">
              <FaCheckCircle className="text-blue-600 mr-2" aria-hidden="true" />
              <span className="text-blue-800">Screen Reader Compatible</span>
            </div>
            <div className="flex items-center">
              <FaCheckCircle className="text-blue-600 mr-2" aria-hidden="true" />
              <span className="text-blue-800">Keyboard Navigation</span>
            </div>
            <div className="flex items-center">
              <FaCheckCircle className="text-blue-600 mr-2" aria-hidden="true" />
              <span className="text-blue-800">WCAG 2.1 AA Compliant</span>
            </div>
          </div>
        </div>

        {/* Security Features */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8" role="region" aria-labelledby="security-features">
          <div className="flex items-center mb-3">
            <FaLock className="text-green-600 mr-2" aria-hidden="true" />
            <h2 id="security-features" className="text-lg font-semibold text-green-900">Enhanced Security Features</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center">
              <FaCreditCard className="text-green-600 mr-2" aria-hidden="true" />
              <span className="text-green-800">Accept.js Tokenization</span>
            </div>
            <div className="flex items-center">
              <FaShieldAlt className="text-green-600 mr-2" aria-hidden="true" />
              <span className="text-green-800">PCI DSS Compliant</span>
            </div>
            <div className="flex items-center">
              <FaLock className="text-green-600 mr-2" aria-hidden="true" />
              <span className="text-green-800">256-bit SSL Encryption</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6" role="alert" aria-live="assertive">
            <div className="flex items-center">
              <div className="text-red-500 mr-3" aria-hidden="true">⚠️</div>
              <div>
                <h3 className="text-red-800 font-medium">Payment Error</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main id="main-content" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            {reportDetails && (
              <AccessibleAuthorizeNetForm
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
          <aside className="lg:col-span-1" aria-labelledby="order-summary">
            <div className="bg-white p-6 rounded-lg border border-gray-200 sticky top-8">
              <h2 id="order-summary" className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

              {reportDetails && (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Report Type:</span>
                    <span className="font-medium">{reportDetails.reportTypeName}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">VIN:</span>
                    <span className="font-mono text-sm break-all">{reportDetails.vin}</span>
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
                <h3 className="text-sm font-medium text-gray-900 mb-3">Security Guarantees</h3>
                <div className="text-xs text-gray-500 space-y-2">
                  <p>✓ Secure 256-bit SSL encryption</p>
                  <p>✓ PCI DSS Level 1 compliant</p>
                  <p>✓ No card data stored on our servers</p>
                  <p>✓ Instant report delivery</p>
                  <p>✓ WCAG 2.1 AA accessibility compliant</p>
                </div>
              </div>

              {/* Accessibility help */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Accessibility Support</h3>
                <div className="text-xs text-gray-500 space-y-2">
                  <p>• Use Tab to navigate between fields</p>
                  <p>• Screen reader announcements enabled</p>
                  <p>• High contrast error indicators</p>
                  <p>• Keyboard shortcuts supported</p>
                </div>
              </div>
            </div>
          </aside>
        </main>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-gray-500">
          <p>
            Powered by Authorize.Net • Secured with Accept.js • WCAG 2.1 AA Compliant •
            <a href="#" className="text-green-600 hover:text-green-700 ml-1 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 rounded">
              Privacy Policy
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
};

/**
 * Main page component with Suspense boundary
 */
const AccessibleAuthorizeNetPaymentPage = () => {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <AccessiblePaymentPageContent />
    </Suspense>
  );
};

export default AccessibleAuthorizeNetPaymentPage;
