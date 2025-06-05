'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaSpinner, FaExclamationTriangle, FaCreditCard, FaShieldAlt, FaLock } from 'react-icons/fa';
import PaymentMethodSelector from '@/components/payment/PaymentMethodSelector';
import { PaymentMethod } from '@/types/authorizenet';
import styles from './payment.module.css';

interface ReportDetails {
  id: number;
  vin: string;
  reportTypeName: string;
  price: number;
  currency: string;
  userId?: number;
}

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reportId = searchParams.get('reportId');

  const [reportDetails, setReportDetails] = useState<ReportDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [step, setStep] = useState<'customer-info' | 'payment-method' | 'payment' | 'success'>('customer-info');
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('stripe');

  // Customer information state
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    if (!reportId) {
      setError('No report ID provided');
      setIsLoading(false);
      return;
    }

    fetchReportDetails();
  }, [reportId]);

  const fetchReportDetails = async () => {
    try {
      const response = await fetch(`/api/reports/${reportId}?detailed=true`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch report details');
      }

      setReportDetails(data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load report details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomerInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reportDetails) return;

    // Validate required fields
    if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email) {
      setError('Please fill in all required fields');
      return;
    }

    // Move to payment method selection
    setStep('payment-method');
    setError('');
  };

  const handlePaymentMethodSubmit = async () => {
    if (!reportDetails) return;

    setIsLoading(true);
    setIsRedirecting(true);
    setError('');

    try {
      let response;

      if (selectedPaymentMethod === 'stripe') {
        response = await fetch('/api/stripe/create-checkout-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            reportId: reportDetails.id,
            amount: reportDetails.price,
            currency: reportDetails.currency,
            customerEmail: customerInfo.email,
            customerName: `${customerInfo.firstName} ${customerInfo.lastName}`,
            metadata: {
              vin: reportDetails.vin,
              reportType: reportDetails.reportTypeName,
              customerPhone: customerInfo.phone || '',
            },
          }),
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to create checkout session');
        }

        // Redirect to Stripe Hosted Checkout
        if (data.data.url) {
          window.location.href = data.data.url;
        } else {
          throw new Error('No checkout URL received');
        }
      } else if (selectedPaymentMethod === 'authorizenet') {
        // For Authorize.Net, redirect to fully branded payment page with VIN Clearance styling
        // Users stay on VIN Clearance throughout the entire payment process - no external redirects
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
        return;
      }
    } catch (err: any) {
      setError(err.message || 'Failed to initialize checkout');
      setIsRedirecting(false);
    } finally {
      setIsLoading(false);
    }
  };



  if (isLoading) {
    return (
      <div className={styles.paymentPage}>
        <div className="container mx-auto px-4">
          <div className={styles.paymentContainer}>
            <div className="text-center py-12">
              <FaSpinner className="animate-spin text-4xl text-blue-600 mb-4" />
              <p>Loading payment details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !reportDetails) {
    return (
      <div className={styles.paymentPage}>
        <div className="container mx-auto px-4">
          <div className={styles.paymentContainer}>
            <div className="text-center py-12">
              <FaExclamationTriangle className="text-4xl text-red-600 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
              <p className="text-gray-600 mb-6">{error}</p>
              <Link
                href="/get-report"
                className={styles.errorBackButton}
                aria-label="Go back to reports page"
              >
                <FaArrowLeft className="mr-2" aria-hidden="true" />
                Back to Reports
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.paymentPage}>
      <div className="container mx-auto px-4">
        <div className={styles.paymentContainer}>
          {/* Header */}
          <div className={styles.paymentHeader}>
            <Link
              href="/get-report"
              className={styles.backButton}
              aria-label="Go back to reports page"
            >
              <FaArrowLeft className={styles.backIcon} aria-hidden="true" />
              Back to Reports
            </Link>
            <h1 className={styles.pageTitle}>Complete Your Payment</h1>
            {reportDetails && (
              <div className={styles.reportSummary}>
                <p><strong>VIN:</strong> {reportDetails.vin}</p>
                <p><strong>Report Type:</strong> {reportDetails.reportTypeName}</p>
                <p><strong>Amount:</strong> ${reportDetails.price.toFixed(2)} {reportDetails.currency.toUpperCase()}</p>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className={styles.mainContent}>
            {step === 'customer-info' && (
              <div className={styles.customerInfoSection}>
                <h2 className={styles.sectionTitle}>Customer Information</h2>
                <form onSubmit={handleCustomerInfoSubmit} className={styles.customerForm}>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label htmlFor="firstName" className={styles.formLabel}>First Name *</label>
                      <input
                        type="text"
                        id="firstName"
                        required
                        className={styles.formInput}
                        value={customerInfo.firstName}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="lastName" className={styles.formLabel}>Last Name *</label>
                      <input
                        type="text"
                        id="lastName"
                        required
                        className={styles.formInput}
                        value={customerInfo.lastName}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.formLabel}>Email Address *</label>
                    <input
                      type="email"
                      id="email"
                      required
                      className={styles.formInput}
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="phone" className={styles.formLabel}>Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      className={styles.formInput}
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>

                  {error && (
                    <div className={styles.errorMessage}>
                      <FaExclamationTriangle className={styles.errorIcon} />
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={styles.continueButton}
                    aria-label="Continue to payment method selection"
                  >
                    {isLoading ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" aria-hidden="true" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FaArrowLeft className="mr-2 rotate-180" aria-hidden="true" />
                        Continue to Payment
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {step === 'payment-method' && (
              <div className={styles.paymentMethodSection}>
                <h2 className={styles.sectionTitle}>Choose Payment Method</h2>

                <PaymentMethodSelector
                  selectedMethod={selectedPaymentMethod}
                  onMethodChange={setSelectedPaymentMethod}
                  disabled={isLoading || isRedirecting}
                />

                {error && (
                  <div className={styles.errorMessage}>
                    <FaExclamationTriangle className={styles.errorIcon} />
                    {error}
                  </div>
                )}

                <div className="flex gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setStep('customer-info')}
                    className={`${styles.continueButton} bg-gray-500 hover:bg-gray-600`}
                    disabled={isLoading || isRedirecting}
                  >
                    <FaArrowLeft className="mr-2" aria-hidden="true" />
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={handlePaymentMethodSubmit}
                    disabled={isLoading || isRedirecting}
                    className={styles.continueButton}
                    aria-label={isLoading || isRedirecting ?
                      (isRedirecting ? 'Redirecting to secure checkout page' : 'Processing payment information') :
                      'Continue to secure checkout page'
                    }
                  >
                    {isLoading || isRedirecting ? (
                      <>
                        <FaSpinner className="animate-spin mr-2" aria-hidden="true" />
                        {isRedirecting ? 'Redirecting to Secure Checkout...' : 'Processing...'}
                      </>
                    ) : (
                      <>
                        <FaLock className="mr-2" aria-hidden="true" />
                        Continue to Secure Checkout
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {isRedirecting && (
              <div className={styles.redirectingSection}>
                <div className={styles.redirectingContainer}>
                  <FaSpinner className={`${styles.redirectingSpinner} animate-spin`} />
                  <h2 className={styles.redirectingTitle}>Redirecting to Secure Checkout</h2>
                  <p className={styles.redirectingMessage}>
                    You are being redirected to Stripe's secure checkout page to complete your payment.
                  </p>
                  <div className={styles.securityBadges}>
                    <div className={styles.securityBadge}>
                      <FaLock className={styles.securityIcon} />
                      <span>SSL Secured</span>
                    </div>
                    <div className={styles.securityBadge}>
                      <FaShieldAlt className={styles.securityIcon} />
                      <span>PCI Compliant</span>
                    </div>
                    <div className={styles.securityBadge}>
                      <FaCreditCard className={styles.securityIcon} />
                      <span>Stripe Powered</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentLoading() {
  return (
    <div className={styles.paymentPage}>
      <div className="container mx-auto px-4">
        <div className={styles.paymentContainer}>
          <div className="text-center py-12">
            <FaSpinner className="animate-spin text-4xl text-blue-600 mb-4" />
            <p>Loading...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Payment() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentContent />
    </Suspense>
  );
}
