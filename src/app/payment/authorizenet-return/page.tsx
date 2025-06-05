'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaSpinner, FaCheckCircle, FaTimesCircle, FaArrowLeft } from 'react-icons/fa';

/**
 * Loading component for Suspense boundary
 */
const LoadingComponent = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
      <p className="text-gray-600">Processing payment result...</p>
    </div>
  </div>
);

/**
 * Authorize.Net Return Page Content
 */
const AuthorizeNetReturnContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [status, setStatus] = useState<'processing' | 'success' | 'failed' | 'cancelled'>('processing');
  const [paymentData, setPaymentData] = useState<any>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const processPaymentResult = async () => {
      try {
        // Get parameters from Authorize.Net return
        const token = searchParams.get('token');
        const payerID = searchParams.get('PayerID');
        const transactionId = searchParams.get('transId');
        
        console.log('Authorize.Net return parameters:', {
          token,
          payerID,
          transactionId,
          allParams: Object.fromEntries(searchParams.entries())
        });

        if (!token) {
          setStatus('cancelled');
          return;
        }

        // Verify the payment with Authorize.Net
        const response = await fetch('/api/authorizenet/verify-hosted-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token,
            transactionId
          }),
        });

        const result = await response.json();

        if (result.success) {
          setPaymentData(result.data);
          setStatus('success');
          
          // Redirect to success page after a short delay
          setTimeout(() => {
            router.push(`/payment/success?paymentId=${result.data.paymentId}&transactionId=${result.data.transactionId}`);
          }, 3000);
        } else {
          setError(result.error || 'Payment verification failed');
          setStatus('failed');
        }

      } catch (err) {
        console.error('Payment result processing error:', err);
        setError('Failed to process payment result');
        setStatus('failed');
      }
    };

    processPaymentResult();
  }, [searchParams, router]);

  if (status === 'processing') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h2>
          <p className="text-gray-600">
            Please wait while we verify your payment with Authorize.Net...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <FaCheckCircle className="text-5xl text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h2>
          <p className="text-gray-600 mb-4">
            Your payment has been processed successfully. You will be redirected to your report shortly.
          </p>
          {paymentData && (
            <div className="bg-green-50 p-3 rounded-md mb-4 text-sm">
              <p><strong>Transaction ID:</strong> {paymentData.transactionId}</p>
              <p><strong>Amount:</strong> ${paymentData.amount}</p>
            </div>
          )}
          <div className="text-sm text-gray-500">
            Redirecting in 3 seconds...
          </div>
        </div>
      </div>
    );
  }

  if (status === 'cancelled') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <FaTimesCircle className="text-5xl text-yellow-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Cancelled</h2>
          <p className="text-gray-600 mb-6">
            Your payment was cancelled. No charges have been made to your account.
          </p>
          <button
            onClick={() => router.push('/get-report')}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            <FaArrowLeft className="inline mr-2" />
            Return to Report Page
          </button>
        </div>
      </div>
    );
  }

  // Failed status
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
        <FaTimesCircle className="text-5xl text-red-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Payment Failed</h2>
        <p className="text-gray-600 mb-4">
          There was an issue processing your payment.
        </p>
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        <div className="space-y-3">
          <button
            onClick={() => router.push('/get-report')}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Main page component with Suspense boundary
 */
const AuthorizeNetReturnPage = () => {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <AuthorizeNetReturnContent />
    </Suspense>
  );
};

export default AuthorizeNetReturnPage;
