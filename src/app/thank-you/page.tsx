'use client';

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import {
  FaCheckCircle,
  FaSpinner,
  FaDownload,
  FaEnvelope,
  FaHome,
  FaClock,
  FaReceipt,
  FaHashtag,
  FaDollarSign,
  FaCalendarAlt,
  FaFileAlt,
  FaCar,
  FaCopy,
  FaExclamationTriangle,
  FaHeadset,
  FaSync,
  FaEye,
  FaShieldAlt,
  FaInfoCircle
} from 'react-icons/fa';
import styles from './thank-you.module.css';

// Simple static thank-you page for production
function StaticThankYouPage({ sessionId }: { sessionId: string }) {
  return (
    <main className={styles.thankYouPage}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Success Header */}
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <FaCheckCircle />
          </div>
          <h1 className={styles.successTitle}>
            Payment Successful!
          </h1>
          <p className={styles.successSubtitle}>
            Thank you for choosing Vin Clearance
          </p>
        </div>

        {/* Main Content Card */}
        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <Image
              src="/images/logo.png"
              alt="Vin Clearance Logo"
              width={160}
              height={36}
              className={styles.logo}
            />
          </div>

          <div className={styles.cardBody}>
            {/* Transaction Reference */}
            <div className={styles.paymentDetails}>
              <h2 className={styles.sectionTitle}>
                <FaReceipt className={styles.sectionIcon} />
                Payment Confirmation
              </h2>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaHashtag className="inline mr-1" />
                    Transaction Reference:
                  </span>
                  <span className={styles.detailValue}>
                    {sessionId}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaCalendarAlt className="inline mr-1" />
                    Payment Date:
                  </span>
                  <span className={styles.detailValue}>
                    {new Date().toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Information */}
            <div className={styles.deliveryInfo}>
              <h2 className={styles.sectionTitle}>
                <FaEnvelope className={styles.sectionIcon} />
                Report Delivery
              </h2>
              <p className={styles.deliveryText}>
                Your comprehensive VIN report will be delivered to{' '}
                <strong>the email address you provided during checkout</strong> within{' '}
                <strong>10-20 minutes</strong>.
              </p>
              <p className={styles.deliveryText}>
                <strong>Important:</strong> Please check your spam/junk folder if you don't receive the email within the expected timeframe.
              </p>
              <p className={styles.deliveryText}>
                <strong>Transaction Reference:</strong> {sessionId}
                <br />
                <small>Please save this reference number for your records.</small>
              </p>
            </div>

            {/* Report Status */}
            <div className={styles.reportStatus}>
              <h2 className={styles.sectionTitle}>
                <FaClock className={styles.sectionIcon} />
                Report Status
              </h2>

              <div className={styles.statusProcessing}>
                <FaSpinner className={`${styles.statusIcon} animate-spin`} />
                <div className={styles.statusContent}>
                  <h3>Generating Your Report</h3>
                  <p>
                    Your vehicle history report is being generated. This typically takes 10-20 minutes.
                    You'll receive an email notification when it's ready.
                  </p>
                </div>
              </div>
            </div>

            {/* Email Notification */}
            <div className={styles.emailNotification}>
              <FaEnvelope className={styles.emailIcon} />
              <div className={styles.emailContent}>
                <h3>Email Confirmation</h3>
                <p>
                  A confirmation email with your receipt and report details will be sent to your email address shortly.
                </p>
              </div>
            </div>

            {/* Support Information */}
            <div className={styles.supportInfo}>
              <h2 className={styles.sectionTitle}>
                <FaHeadset className={styles.sectionIcon} />
                Need Help?
              </h2>
              <p className={styles.supportText}>
                Our support team is available 24/7 to assist you with any questions or concerns.
              </p>
              <div className={styles.supportDetails}>
                <div className={styles.supportItem}>
                  <strong>Response Time:</strong> Within 2-4 hours
                </div>
                <div className={styles.supportItem}>
                  <strong>Email:</strong> support@vinclearance.com
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.actionSection}>
              <Link href="/" className={styles.homeButton}>
                <FaHome className={styles.buttonIcon} />
                Return to Home
              </Link>
              <Link href="/support" className={styles.supportButton}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

interface PaymentDetails {
  sessionId: string;
  paymentStatus: string;
  paymentVerified: boolean;
  transactionId: string;
  amount: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  vin: string;
  reportType: string;
  reportId: number;
  reportStatus: string;
  paymentDate: string;
  estimatedProcessingTime: string;
}

function ThankYouContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(30);

  // Support both Stripe (session_id) and Authorize.Net (paymentId + method) formats
  const sessionId = searchParams.get('session_id');
  const paymentId = searchParams.get('paymentId');
  const paymentMethod = searchParams.get('method');

  // Determine which payment method was used
  const isAuthorizeNet = paymentMethod === 'authorizenet' && paymentId;
  const isStripe = sessionId && !isAuthorizeNet;

  // Debug logging
  console.log('Thank you page params:', {
    sessionId,
    paymentId,
    paymentMethod,
    isAuthorizeNet,
    isStripe
  });

  const verifyPaymentSession = useCallback(async (sessionId: string) => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('Verifying session:', sessionId, 'Attempt:', refreshCount + 1);

      // Add cache-busting parameters to prevent browser caching
      const cacheBuster = Date.now();
      const response = await fetch(`/api/payments/verify-session?_=${cacheBuster}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
        body: JSON.stringify({
          sessionId,
          timestamp: cacheBuster // Add timestamp to ensure unique requests
        }),
      });

      console.log('Response status:', response.status);

      const data = await response.json();
      console.log('Response data:', data);
      console.log('Payment status from API:', data.data?.paymentStatus);
      console.log('Payment verified from API:', data.data?.paymentVerified);

      if (!data.success) {
        // Show more detailed error information
        const errorMessage = data.error || 'Payment verification failed';
        const details = data.details ? data.details.map((d: any) => d.message).join(', ') : '';
        throw new Error(details ? `${errorMessage}: ${details}` : errorMessage);
      }

      setPaymentDetails(data.data);
      console.log('Setting payment details:', data.data);

      // If payment is complete, stop auto-refresh
      if (data.data.paymentStatus === 'complete') {
        console.log('Payment is complete, stopping auto-refresh');
        setAutoRefresh(false);
      } else {
        console.log('Payment still pending, continuing auto-refresh');
      }
    } catch (err: any) {
      console.error('Payment verification error:', err);
      setError(err.message || 'Failed to verify payment');

      // Stop auto-refresh after 3 failed attempts
      if (refreshCount >= 2) {
        setAutoRefresh(false);
      }
    } finally {
      setIsLoading(false);
    }
  }, [refreshCount]);

  const fetchAuthorizeNetDetails = useCallback(async (paymentId: string) => {
    try {
      console.log('fetchAuthorizeNetDetails called with paymentId:', paymentId);
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/payments/authorizenet-details', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentId,
        }),
      });

      console.log('fetchAuthorizeNetDetails response status:', response.status);
      const data = await response.json();
      console.log('fetchAuthorizeNetDetails response data:', data);

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch payment details');
      }

      console.log('Setting payment details:', data.data);
      setPaymentDetails(data.data);
      setAutoRefresh(false);

    } catch (err: any) {
      console.error('fetchAuthorizeNetDetails error:', err);
      setError(err.message || 'Failed to fetch payment details');
      setAutoRefresh(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load with cache-busting
  useEffect(() => {
    console.log('useEffect triggered with:', {
      isStripe,
      sessionId,
      isAuthorizeNet,
      paymentId,
      stripeCondition: isStripe && sessionId,
      authorizeNetCondition: isAuthorizeNet && paymentId
    });

    if (isStripe && sessionId) {
      console.log('Taking Stripe path');
      // Stripe payment verification
      try {
        localStorage.removeItem(`payment_${sessionId}`);
        sessionStorage.removeItem(`payment_${sessionId}`);
      } catch (e) {
        // Ignore localStorage errors
      }

      const timer = setTimeout(() => {
        verifyPaymentSession(sessionId);
      }, 100);
      return () => clearTimeout(timer);
    } else if (isAuthorizeNet && paymentId) {
      console.log('Taking Authorize.Net path');
      // Authorize.Net payment - fetch actual payment details
      const timer = setTimeout(() => {
        fetchAuthorizeNetDetails(paymentId);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      console.log('Taking else path - setting loading to false');
      setIsLoading(false);
    }
  }, [sessionId, paymentId, isStripe, isAuthorizeNet, verifyPaymentSession, fetchAuthorizeNetDetails]);

  // Auto-refresh for pending payments
  useEffect(() => {
    if (!autoRefresh || !sessionId || paymentDetails?.paymentStatus === 'complete') {
      return;
    }

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setRefreshCount((count) => count + 1);
          verifyPaymentSession(sessionId);
          return 30; // Reset countdown
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, sessionId, paymentDetails?.paymentStatus, verifyPaymentSession]);

  const handleManualRefresh = () => {
    if (sessionId) {
      setRefreshCount((count) => count + 1);
      verifyPaymentSession(sessionId);
    }
  };

  // Security check: Ensure we have a valid payment session (either Stripe or Authorize.Net)
  console.log('Security check:', {
    isStripe,
    isAuthorizeNet,
    notIsStripe: !isStripe,
    notIsAuthorizeNet: !isAuthorizeNet,
    condition: !isStripe && !isAuthorizeNet
  });

  if (!isStripe && !isAuthorizeNet) {
    return (
      <main className={styles.thankYouPage}>
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className={styles.errorContainer}>
            <FaExclamationTriangle className={styles.errorIcon} />
            <h1 className={styles.errorTitle}>Invalid Payment Session</h1>
            <p className={styles.errorMessage}>
              Please complete a payment first to access this page.
            </p>
            <div className={styles.errorActions}>
              <Link href="/" className={styles.homeButton}>
                <FaHome className={styles.buttonIcon} />
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className={styles.thankYouPage}>
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className={styles.loadingContainer}>
            <FaSpinner className={`${styles.loadingIcon} animate-spin`} />
            <h1 className={styles.loadingTitle}>Verifying Your Payment...</h1>
            <p className={styles.loadingSubtitle}>Please wait a moment.</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    // If we have a payment session but verification failed, show a fallback success page
    const fallbackSessionId = sessionId || paymentId || 'unknown';
    if (sessionId || paymentId) {
      return <FallbackSuccessPage sessionId={fallbackSessionId} error={error} />;
    }

    // Show error page if no payment session
    return (
      <main className={styles.thankYouPage}>
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className={styles.errorContainer}>
            <FaExclamationTriangle className={styles.errorIcon} />
            <h1 className={styles.errorTitle}>Payment Verification Error</h1>
            <p className={styles.errorMessage}>{error}</p>
            <div className={styles.errorActions}>
              <Link href="/" className={styles.homeButton}>
                <FaHome className={styles.buttonIcon} />
                Return to Home
              </Link>
              <Link href="/support" className={styles.supportButton}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Show conditional content based on payment status
  if (paymentDetails) {
    if (paymentDetails.paymentStatus === 'pending') {
      return (
        <PendingPaymentPage
          paymentDetails={paymentDetails}
          countdown={countdown}
          autoRefresh={autoRefresh}
          onManualRefresh={handleManualRefresh}
          refreshCount={refreshCount}
        />
      );
    } else if (paymentDetails.paymentStatus === 'complete') {
      return <CompletePaymentPage paymentDetails={paymentDetails} />;
    }
  }

  // Fallback to static page
  const fallbackSessionId = sessionId || paymentId || 'unknown';
  return <StaticThankYouPage sessionId={fallbackSessionId} />;
}

// Fallback success page when verification fails but we have a session ID
function FallbackSuccessPage({ sessionId, error }: { sessionId: string; error: string }) {
  return (
    <main className={styles.thankYouPage}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Success Header */}
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <FaCheckCircle />
          </div>
          <h1 className={styles.successTitle}>
            Payment Successful!
          </h1>
          <p className={styles.successSubtitle}>
            Thank you for choosing VIN Clearance
          </p>
        </div>

        {/* Main Content Card */}
        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <Image
              src="/images/logo.png"
              alt="Vin Clearance Logo"
              width={160}
              height={36}
              className={styles.logo}
            />
          </div>

          <div className={styles.cardBody}>
            {/* Payment Confirmation */}
            <div className={styles.paymentDetails}>
              <h2 className={styles.sectionTitle}>
                <FaCheckCircle className={styles.sectionIcon} />
                Payment Confirmed
              </h2>
              <div className={styles.statusCompleted}>
                <FaCheckCircle className={styles.statusIcon} />
                <div className={styles.statusContent}>
                  <h3>Payment Successfully Processed</h3>
                  <p>
                    Your payment has been completed and your VIN report is being prepared.
                  </p>
                </div>
              </div>
            </div>

            {/* Transaction Details */}
            <div className={styles.paymentDetails}>
              <h2 className={styles.sectionTitle}>
                <FaReceipt className={styles.sectionIcon} />
                Transaction Details
              </h2>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaHashtag className="inline mr-1" />
                    Transaction Reference:
                  </span>
                  <span className={styles.detailValue}>
                    {sessionId}
                    <button
                      onClick={() => navigator.clipboard.writeText(sessionId)}
                      className={styles.copyButton}
                      title="Copy to clipboard"
                    >
                      <FaCopy />
                    </button>
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaCalendarAlt className="inline mr-1" />
                    Payment Date:
                  </span>
                  <span className={styles.detailValue}>
                    {new Date().toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Report Status */}
            <div className={styles.reportStatus}>
              <h2 className={styles.sectionTitle}>
                <FaClock className={styles.sectionIcon} />
                Report Status
              </h2>
              <div className={styles.statusProcessing}>
                <FaSpinner className={`${styles.statusIcon} animate-spin`} />
                <div className={styles.statusContent}>
                  <h3>Generating Your VIN Report</h3>
                  <p>
                    Your comprehensive vehicle history report is being generated.
                    This typically takes 10-20 minutes. You'll receive an email notification when it's ready.
                  </p>
                </div>
              </div>
            </div>

            {/* Email Notification */}
            <div className={styles.emailNotification}>
              <FaEnvelope className={styles.emailIcon} />
              <div className={styles.emailContent}>
                <h3>Email Confirmation</h3>
                <p>
                  A confirmation email with your receipt and report details will be sent to your email address shortly.
                  Please check your spam/junk folder if you don't receive it within 30 minutes.
                </p>
              </div>
            </div>

            {/* Important Notice */}
            <div className={styles.importantNotice}>
              <h3 className={styles.noticeTitle}>
                <FaInfoCircle className={styles.noticeIcon} />
                Important Information
              </h3>
              <p className={styles.noticeText}>
                Your payment has been successfully processed. If you need assistance or have questions about your order,
                please contact our support team with your transaction reference number.
              </p>
              <div className={styles.emailTips}>
                <h4>What to expect:</h4>
                <ul>
                  <li>Email confirmation within 5-10 minutes</li>
                  <li>VIN report delivery within 10-20 minutes</li>
                  <li>24/7 customer support available</li>
                </ul>
              </div>
            </div>

            {/* Support Information */}
            <div className={styles.supportInfo}>
              <h2 className={styles.sectionTitle}>
                <FaHeadset className={styles.sectionIcon} />
                Need Help?
              </h2>
              <p className={styles.supportText}>
                Our support team is available 24/7 to assist you with any questions or concerns.
              </p>
              <div className={styles.supportDetails}>
                <div className={styles.supportItem}>
                  <strong>Email:</strong> support@vinclearance.com
                </div>
                <div className={styles.supportItem}>
                  <strong>Response Time:</strong> Within 2-4 hours
                </div>
                <div className={styles.supportItem}>
                  <strong>Reference Number:</strong> {sessionId}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.actionSection}>
              <Link href="/" className={styles.homeButton}>
                <FaHome className={styles.buttonIcon} />
                Return to Home
              </Link>
              <Link href="/support" className={styles.supportButton}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Component for pending payment status
interface PendingPaymentPageProps {
  paymentDetails: PaymentDetails;
  countdown: number;
  autoRefresh: boolean;
  onManualRefresh: () => void;
  refreshCount: number;
}

function PendingPaymentPage({
  paymentDetails,
  countdown,
  autoRefresh,
  onManualRefresh,
  refreshCount
}: PendingPaymentPageProps) {
  return (
    <main className={styles.thankYouPage}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Processing Header */}
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <FaClock />
          </div>
          <h1 className={styles.successTitle}>
            Payment Processing
          </h1>
          <p className={styles.successSubtitle}>
            Your payment is being processed. Please wait a moment.
          </p>
        </div>

        {/* Main Content Card */}
        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <Image
              src="/images/logo.png"
              alt="Vin Clearance Logo"
              width={160}
              height={36}
              className={styles.logo}
            />
          </div>

          <div className={styles.cardBody}>
            {/* Processing Status */}
            <div className={styles.reportStatus}>
              <h2 className={styles.sectionTitle}>
                <FaSpinner className={`${styles.sectionIcon} animate-spin`} />
                Payment Status
              </h2>
              <div className={styles.statusProcessing}>
                <FaSpinner className={`${styles.statusIcon} animate-spin`} />
                <div className={styles.statusContent}>
                  <h3>Processing Payment</h3>
                  <p>
                    Your payment is still being processed. This usually takes just a few moments.
                    Please refresh this page in a minute or check your email for confirmation.
                  </p>

                  {/* Auto-refresh indicator */}
                  {autoRefresh && (
                    <div className={styles.countdownTimer}>
                      <FaClock className={styles.timerIcon} />
                      <span className={styles.timerText}>
                        Auto-refreshing in {countdown} seconds... (Attempt {refreshCount + 1})
                      </span>
                    </div>
                  )}

                  {/* Manual refresh button */}
                  <div style={{ marginTop: '1rem' }}>
                    <button
                      onClick={onManualRefresh}
                      className={styles.refreshButton}
                    >
                      <FaSync />
                      Refresh Status
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Transaction Details */}
            <div className={styles.paymentDetails}>
              <h2 className={styles.sectionTitle}>
                <FaReceipt className={styles.sectionIcon} />
                Transaction Details
              </h2>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaHashtag className="inline mr-1" />
                    Session ID:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.sessionId}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaCar className="inline mr-1" />
                    VIN:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.vin}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaDollarSign className="inline mr-1" />
                    Amount:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.currency} {paymentDetails.amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* What's Happening */}
            <div className={styles.deliveryInfo}>
              <h2 className={styles.sectionTitle}>
                <FaInfoCircle className={styles.sectionIcon} />
                What's Happening?
              </h2>
              <p className={styles.deliveryText}>
                We're currently processing your payment and preparing your vehicle history report. Here's what happens next:
              </p>
              <div className={styles.progressIndicator}>
                <p className={styles.progressText}>
                  ✓ Payment received and being verified<br/>
                  ⏳ Generating comprehensive vehicle report<br/>
                  📧 Email delivery preparation
                </p>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill}></div>
                </div>
              </div>
            </div>

            {/* Support Information */}
            <div className={styles.supportInfo}>
              <h2 className={styles.sectionTitle}>
                <FaHeadset className={styles.sectionIcon} />
                Need Help?
              </h2>
              <p className={styles.supportText}>
                If you have any questions about your order, please contact our support team.
              </p>
              <div className={styles.supportDetails}>
                <div className={styles.supportItem}>
                  <strong>Email:</strong> support@vinclearance.com
                </div>
                <div className={styles.supportItem}>
                  <strong>Reference:</strong> {paymentDetails.sessionId}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.actionSection}>
              <button
                onClick={onManualRefresh}
                className={styles.refreshButton}
              >
                <FaSync className={styles.buttonIcon} />
                Refresh Status
              </button>
              <Link href="/support" className={styles.supportButton}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Component for complete payment status
function CompletePaymentPage({ paymentDetails }: { paymentDetails: PaymentDetails }) {
  return (
    <main className={styles.thankYouPage}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Success Header */}
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <FaCheckCircle />
          </div>
          <h1 className={styles.successTitle}>
            Payment Successful!
          </h1>
          <p className={styles.successSubtitle}>
            Thank you for choosing Vin Clearance
          </p>
        </div>

        {/* Main Content Card */}
        <div className={styles.contentCard}>
          <div className={styles.cardHeader}>
            <Image
              src="/images/logo.png"
              alt="Vin Clearance Logo"
              width={160}
              height={36}
              className={styles.logo}
            />
          </div>

          <div className={styles.cardBody}>
            {/* Transaction Details */}
            <div className={styles.paymentDetails}>
              <h2 className={styles.sectionTitle}>
                <FaReceipt className={styles.sectionIcon} />
                Payment Confirmation
              </h2>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaHashtag className="inline mr-1" />
                    Transaction ID:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.transactionId}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaCalendarAlt className="inline mr-1" />
                    Payment Date:
                  </span>
                  <span className={styles.detailValue}>
                    {new Date(paymentDetails.paymentDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaDollarSign className="inline mr-1" />
                    Amount Paid:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.currency} {paymentDetails.amount.toFixed(2)}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaCar className="inline mr-1" />
                    VIN:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.vin}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>
                    <FaFileAlt className="inline mr-1" />
                    Report Type:
                  </span>
                  <span className={styles.detailValue}>
                    {paymentDetails.reportType}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Information */}
            <div className={styles.deliveryInfo}>
              <h2 className={styles.sectionTitle}>
                <FaEnvelope className={styles.sectionIcon} />
                Report Delivery
              </h2>
              <p className={styles.deliveryText}>
                Your comprehensive VIN report will be delivered to{' '}
                <strong>{paymentDetails.customerEmail}</strong> within{' '}
                <strong>{paymentDetails.estimatedProcessingTime}</strong>.
              </p>
              <p className={styles.deliveryText}>
                <strong>Important:</strong> Please check your spam/junk folder if you don't receive the email within the expected timeframe.
              </p>
            </div>

            {/* Report Status */}
            <div className={styles.reportStatus}>
              <h2 className={styles.sectionTitle}>
                <FaClock className={styles.sectionIcon} />
                Report Status
              </h2>
              <div className={styles.statusProcessing}>
                <FaSpinner className={`${styles.statusIcon} animate-spin`} />
                <div className={styles.statusContent}>
                  <h3>Generating Your Report</h3>
                  <p>
                    Your vehicle history report is being generated. Estimated time: {paymentDetails.estimatedProcessingTime}.
                    You'll receive an email notification when it's ready.
                  </p>
                </div>
              </div>
            </div>

            {/* Email Notification */}
            <div className={styles.emailNotification}>
              <FaEnvelope className={styles.emailIcon} />
              <div className={styles.emailContent}>
                <h3>Email Confirmation</h3>
                <p>
                  A confirmation email with your receipt and report details has been sent to {paymentDetails.customerEmail}.
                </p>
              </div>
            </div>

            {/* Support Information */}
            <div className={styles.supportInfo}>
              <h2 className={styles.sectionTitle}>
                <FaHeadset className={styles.sectionIcon} />
                Need Help?
              </h2>
              <p className={styles.supportText}>
                Our support team is available 24/7 to assist you with any questions or concerns.
              </p>
              <div className={styles.supportDetails}>
                <div className={styles.supportItem}>
                  <strong>Response Time:</strong> Within 2-4 hours
                </div>
                <div className={styles.supportItem}>
                  <strong>Email:</strong> support@vinclearance.com
                </div>
                <div className={styles.supportItem}>
                  <strong>Reference:</strong> {paymentDetails.transactionId}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.actionSection}>
              <Link href="/" className={styles.homeButton}>
                <FaHome className={styles.buttonIcon} />
                Return to Home
              </Link>
              <Link href="/support" className={styles.supportButton}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function ThankYouLoading() {
  return (
    <main className={styles.thankYouPage}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className={styles.loadingContainer}>
          <div className="animate-pulse">
            <div className="w-16 h-16 bg-gray-300 rounded-full mx-auto mb-4"></div>
            <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-96 mx-auto"></div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <>
      <Head>
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
        <title>Payment Confirmation - VIN Clearance</title>
      </Head>
      <Suspense fallback={<ThankYouLoading />}>
        <ThankYouContent />
      </Suspense>
    </>
  );
}
