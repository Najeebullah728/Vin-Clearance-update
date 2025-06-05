'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { FaSpinner, FaArrowLeft, FaLock, FaShieldAlt, FaCreditCard } from 'react-icons/fa';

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

const IFramePaymentContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [reportDetails, setReportDetails] = useState<ReportDetails | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [error, setError] = useState('');
  const [paymentToken, setPaymentToken] = useState('');
  const [showIframe, setShowIframe] = useState(false);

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
    }
  }, [searchParams]);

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
        console.log('Hosted session created, setting up iframe...');
        setPaymentToken(result.data.token);
        setShowIframe(true);
        setIsCreatingSession(false);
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

  useEffect(() => {
    if (showIframe && paymentToken) {
      // Set up the iframe communication
      if (!window.AuthorizeNetIFrame) {
        window.AuthorizeNetIFrame = {};
      }

      window.AuthorizeNetIFrame.onReceiveCommunication = function(querystr) {
        const params = parseQueryString(querystr);
        console.log('Received communication:', params);
        
        switch (params["action"]) {
          case "successfulSave":
            console.log('Payment profile saved successfully');
            break;
          case "cancel":
            console.log('Payment cancelled');
            setShowIframe(false);
            break;
          case "resizeWindow":
            const w = parseInt(params["width"]);
            const h = parseInt(params["height"]);
            const iframe = document.getElementById("authorize-net-iframe") as HTMLIFrameElement;
            if (iframe) {
              iframe.style.width = w.toString() + "px";
              iframe.style.height = h.toString() + "px";
            }
            break;
          case "transactResponse":
            console.log('Transaction completed:', params["response"]);
            // Hide iframe and redirect to success page
            setShowIframe(false);
            router.push('/thank-you');
            break;
        }
      };

      // Submit the form to the iframe
      setTimeout(() => {
        const form = document.getElementById("authorize-net-form") as HTMLFormElement;
        if (form) {
          form.submit();
        }
      }, 100);
    }
  }, [showIframe, paymentToken, router]);

  const parseQueryString = (str: string) => {
    const vars: any = {};
    const arr = str.split('&');
    for (let i = 0; i < arr.length; i++) {
      const pair = arr[i].split('=');
      vars[pair[0]] = decodeURIComponent(pair[1]);
    }
    return vars;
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="text-2xl font-bold text-gray-800">VIN Clearance</h1>
                <div className="flex items-center space-x-2 text-green-600">
                  <FaLock className="text-sm" />
                  <span className="text-sm font-medium">Secure Payment</span>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <FaShieldAlt className="text-green-600" />
                <span>256-bit SSL Encryption</span>
              </div>
            </div>
          </div>
        </div>

      <div className="container mx-auto px-4 py-8">
        {!showIframe ? (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Payment Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 sticky top-8">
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

                  <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 text-green-700">
                      <FaShieldAlt />
                      <span className="text-sm font-medium">Secure Payment Guarantee</span>
                    </div>
                    <p className="text-xs text-green-600 mt-1">
                      Your payment information is encrypted and secure
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Form */}
              <div className="lg:col-span-2">
                <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Payment</h2>
                  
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

                  <div className="space-y-6">
                    <div className="text-center">
                      <p className="text-gray-600 mb-4">
                        Click below to proceed to our secure payment form powered by Authorize.Net
                      </p>
                      
                      <button
                        onClick={handleCreateHostedSession}
                        disabled={isCreatingSession}
                        className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-medium text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                      >
                        {isCreatingSession ? (
                          <div className="flex items-center justify-center space-x-2">
                            <FaSpinner className="animate-spin" />
                            <span>Setting up secure payment...</span>
                          </div>
                        ) : (
                          `Continue to Secure Payment - $${reportDetails.price.toFixed(2)}`
                        )}
                      </button>
                    </div>

                    <div className="text-center">
                      <button
                        onClick={() => router.back()}
                        disabled={isCreatingSession}
                        className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        <FaArrowLeft className="mr-2" />
                        Back to Report Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Iframe Payment Form */
          <div className="max-w-4xl mx-auto">
            <div className="payment-iframe-container bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              {/* Custom Header */}
              <div className="payment-header bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">VIN Clearance - Secure Payment</h2>
                    <p className="text-blue-100">Complete your ${reportDetails.price.toFixed(2)} payment securely with Authorize.Net</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="security-badge flex items-center space-x-2">
                      <FaLock />
                      <span className="text-sm">SSL Encrypted</span>
                    </div>
                    <div className="security-badge flex items-center space-x-2">
                      <FaShieldAlt />
                      <span className="text-sm">PCI Compliant</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Iframe Container */}
              <div className="p-6">
                <div id="iframe-holder" className="w-full">
                  <iframe 
                    id="authorize-net-iframe" 
                    name="authorize-net-iframe" 
                    width="100%" 
                    height="600"
                    frameBorder="0" 
                    scrolling="no"
                    className="border border-gray-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Custom Footer */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <div className="flex items-center space-x-4">
                    <span className="font-medium">Powered by Authorize.Net</span>
                    <span>•</span>
                    <span>PCI DSS Compliant</span>
                    <span>•</span>
                    <span>256-bit SSL Encryption</span>
                  </div>
                  <button
                    onClick={() => setShowIframe(false)}
                    className="text-blue-600 hover:text-blue-800 transition-colors font-medium"
                  >
                    ← Back to Summary
                  </button>
                </div>
                <div className="mt-2 text-xs text-gray-500 text-center">
                  Your payment information is processed securely by Authorize.Net and never stored on our servers.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hidden form for iframe submission */}
        {showIframe && paymentToken && (
          <form 
            id="authorize-net-form" 
            method="post" 
            action="https://accept.authorize.net/payment/payment" 
            target="authorize-net-iframe"
            style={{ display: 'none' }}
          >
            <input type="hidden" name="token" value={paymentToken} />
          </form>
        )}
      </div>
    </div>
  );
};

const AuthorizeNetIFramePage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <IFramePaymentContent />
    </Suspense>
  );
};

// Add global type declaration
declare global {
  interface Window {
    AuthorizeNetIFrame: {
      onReceiveCommunication: (querystr: string) => void;
    };
  }
}

export default AuthorizeNetIFramePage;
