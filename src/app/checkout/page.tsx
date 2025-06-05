'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaArrowLeft, FaSpinner, FaExclamationTriangle, FaCreditCard } from 'react-icons/fa';
import styles from './checkout.module.css';

interface ReportDetails {
  id: number;
  vin: string;
  price: number;
  currency: string;
  reportType: string;
  userId?: number;
}

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [reportDetails, setReportDetails] = useState<ReportDetails | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const reportId = searchParams.get('reportId');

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
      const response = await fetch(`/api/reports/${reportId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch report details');
      }
      
      const data = await response.json();
      setReportDetails(data.data);
      setIsLoading(false);
    } catch (err) {
      setError('Failed to load report details');
      setIsLoading(false);
    }
  };

  const handleCustomerInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reportDetails) return;

    setIsRedirecting(true);
    setError('');

    try {
      // Create Checkout Session
      const response = await fetch('/api/stripe/create-checkout-session', {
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
            reportType: reportDetails.reportType,
            customerPhone: customerInfo.phone || '',
          },
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      window.location.href = data.data.url;
    } catch (err: any) {
      setError(err.message || 'Failed to initialize checkout');
      setIsRedirecting(false);
    }
  };



  if (isLoading && !reportDetails) {
    return <CheckoutLoading />;
  }

  if (error && !reportDetails) {
    return <CheckoutError error={error} />;
  }

  return (
    <div className={styles.checkoutPage}>
      <div className="container mx-auto px-4">
        <Link href="/" className={styles.backLink}>
          <FaArrowLeft className="mr-2" />
          Return to Home
        </Link>

        <div className={styles.checkoutContainer}>
          {/* Order Summary */}
          <div className={styles.orderSummary}>
            <h2 className={styles.summaryTitle}>Order Summary</h2>
            {reportDetails && (
              <div className={styles.summaryContent}>
                <div className={styles.reportInfo}>
                  <h3>{reportDetails.reportType}</h3>
                  <p className={styles.vin}>VIN: {reportDetails.vin}</p>
                </div>
                <div className={styles.priceInfo}>
                  <div className={styles.priceRow}>
                    <span>Report Price:</span>
                    <span>{reportDetails.currency.toUpperCase()} {reportDetails.price.toFixed(2)}</span>
                  </div>
                  <div className={styles.totalRow}>
                    <span>Total:</span>
                    <span>{reportDetails.currency.toUpperCase()} {reportDetails.price.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className={styles.mainContent}>
            <div className={styles.customerInfoSection}>
              <h1 className={styles.sectionTitle}>Customer Information</h1>
              <p className={styles.sectionDescription}>
                Please provide your information to proceed to secure checkout.
              </p>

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

                <div className={styles.checkoutInfo}>
                  <div className={styles.checkoutInfoIcon}>
                    <FaCreditCard />
                  </div>
                  <div className={styles.checkoutInfoContent}>
                    <h3>Secure Checkout</h3>
                    <p>You'll be redirected to Stripe's secure checkout page to complete your payment.</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isRedirecting}
                  className={styles.continueButton}
                >
                  {isRedirecting ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Redirecting to Checkout...
                    </>
                  ) : (
                    <>
                      <FaCreditCard className="mr-2" />
                      Proceed to Secure Checkout
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutLoading() {
  return (
    <div className={styles.checkoutPage}>
      <div className="container mx-auto px-4">
        <div className={styles.loadingContainer}>
          <FaSpinner className="animate-spin text-4xl text-blue-600 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Loading Checkout</h2>
          <p className="text-gray-600">Please wait while we prepare your order...</p>
        </div>
      </div>
    </div>
  );
}

function CheckoutError({ error }: { error: string }) {
  return (
    <div className={styles.checkoutPage}>
      <div className="container mx-auto px-4">
        <div className={styles.errorContainer}>
          <FaExclamationTriangle className="text-4xl text-red-600 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Checkout Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/" className={styles.backButton}>
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutContent />
    </Suspense>
  );
}
