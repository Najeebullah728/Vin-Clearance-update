'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FaCheckCircle,
  FaDownload,
  FaEnvelope,
  FaSpinner,
  FaExclamationTriangle,
  FaHome,
  FaClock,
  FaReceipt,
  FaHashtag,
  FaDollarSign,
  FaCalendarAlt,
  FaFileAlt,
  FaCar,
  FaCopy
} from 'react-icons/fa';
import styles from './success.module.css';

interface PaymentDetails {
  id: string;
  amount: number;
  currency: string;
  status: string;
  reportId: number;
  customerEmail: string;
  vin: string;
  reportType: string;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [reportStatus, setReportStatus] = useState<'processing' | 'ready' | 'error'>('processing');

  const sessionId = searchParams.get('session_id');
  const paymentIntentId = searchParams.get('payment_intent');
  const paymentIntentClientSecret = searchParams.get('payment_intent_client_secret');

  useEffect(() => {
    if (!sessionId && !paymentIntentId && !paymentIntentClientSecret) {
      setError('No payment information found');
      setIsLoading(false);
      return;
    }

    fetchPaymentDetails();
  }, [sessionId, paymentIntentId, paymentIntentClientSecret]);

  const fetchPaymentDetails = async () => {
    try {
      // Security check: Ensure we have valid payment identifiers
      if (!sessionId && !paymentIntentId && !paymentIntentClientSecret) {
        throw new Error('Invalid payment session. Please complete a payment first.');
      }

      const response = await fetch(`/api/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          paymentIntentId,
          paymentIntentClientSecret,
        }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Payment not found. This may be an invalid or expired payment session.');
        }
        throw new Error('Failed to verify payment');
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Payment verification failed');
      }

      setPaymentDetails(data.data);

      // Start polling for report status
      pollReportStatus(data.data.reportId);

      // Send confirmation email if not already sent
      if (data.data.emailSent === false) {
        await sendConfirmationEmail(data.data);
      }

    } catch (err: any) {
      setError(err.message || 'Failed to verify payment');
    } finally {
      setIsLoading(false);
    }
  };

  const sendConfirmationEmail = async (paymentData: any) => {
    try {
      await fetch('/api/payments/send-confirmation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentId: paymentData.id,
          transactionId: paymentData.id,
        }),
      });
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
      // Don't throw error as this shouldn't block the success page
    }
  };

  const pollReportStatus = async (reportId: number) => {
    const maxAttempts = 30; // 5 minutes with 10-second intervals
    let attempts = 0;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/reports/${reportId}/status`);
        const data = await response.json();
        
        if (data.success && data.data.status === 'completed') {
          setReportStatus('ready');
          return;
        }
        
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 10000); // Check every 10 seconds
        } else {
          setReportStatus('error');
        }
      } catch (err) {
        console.error('Error checking report status:', err);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 10000);
        } else {
          setReportStatus('error');
        }
      }
    };

    checkStatus();
  };

  const downloadReport = async () => {
    if (!paymentDetails) return;

    try {
      const response = await fetch(`/api/reports/${paymentDetails.reportId}/download`);
      
      if (!response.ok) {
        throw new Error('Failed to download report');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `vehicle-report-${paymentDetails.vin}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Failed to download report. Please contact support.');
    }
  };

  if (isLoading) {
    return <PaymentSuccessLoading />;
  }

  if (error) {
    return <PaymentSuccessError error={error} />;
  }

  return (
    <div className={styles.successPage}>
      <div className="container mx-auto px-4">
        <div className={styles.successContainer}>
          <div className={styles.successHeader}>
            <FaCheckCircle className={styles.successIcon} />
            <h1 className={styles.successTitle}>Payment Successful!</h1>
            <p className={styles.successSubtitle}>
              Thank you for your purchase. Your payment has been processed successfully.
            </p>
          </div>

          {paymentDetails && (
            <>
              <div className={styles.paymentDetails}>
                <h2 className={styles.detailsTitle}>
                  <FaReceipt className="inline mr-2" />
                  Payment Confirmation Details
                </h2>
                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>
                      <FaHashtag className="inline mr-1" />
                      Transaction ID:
                    </span>
                    <span className={styles.detailValue} title="Click to copy">
                      {paymentDetails.id}
                      <button
                        onClick={() => navigator.clipboard.writeText(paymentDetails.id)}
                        className="ml-2 text-blue-600 hover:text-blue-800 text-sm"
                        title="Copy transaction ID"
                      >
                        <FaCopy className="inline" />
                      </button>
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>
                      <FaDollarSign className="inline mr-1" />
                      Amount Paid:
                    </span>
                    <span className={styles.detailValue}>
                      {paymentDetails.currency.toUpperCase()} ${paymentDetails.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>
                      <FaCalendarAlt className="inline mr-1" />
                      Payment Date:
                    </span>
                    <span className={styles.detailValue}>
                      {new Date(paymentDetails.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZoneName: 'short',
                      })}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>
                      <FaEnvelope className="inline mr-1" />
                      Email:
                    </span>
                    <span className={styles.detailValue}>{paymentDetails.customerEmail}</span>
                  </div>
                </div>
              </div>

              <div className={styles.orderSummary}>
                <h2 className={styles.detailsTitle}>
                  <FaFileAlt className="inline mr-2" />
                  Order Summary
                </h2>
                <div className={styles.orderDetails}>
                  <div className={styles.orderItem}>
                    <div className={styles.orderItemHeader}>
                      <span className={styles.orderItemName}>{paymentDetails.reportType}</span>
                      <span className={styles.orderItemPrice}>
                        {paymentDetails.currency.toUpperCase()} ${paymentDetails.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className={styles.orderItemDetails}>
                      <span className={styles.vinNumber}>
                        <FaCar className="inline mr-1" />
                        VIN: {paymentDetails.vin}
                      </span>
                      <span className={styles.reportId}>
                        Report ID: #{paymentDetails.reportId}
                      </span>
                    </div>
                  </div>
                  <div className={styles.orderTotal}>
                    <span className={styles.totalLabel}>Total Paid:</span>
                    <span className={styles.totalAmount}>
                      {paymentDetails.currency.toUpperCase()} ${paymentDetails.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className={styles.nextSteps}>
            <h2 className={styles.detailsTitle}>
              <FaClock className="inline mr-2" />
              Next Steps
            </h2>
            <div className={styles.stepsContainer}>
              <div className={styles.step}>
                <div className={styles.stepNumber}>1</div>
                <div className={styles.stepContent}>
                  <h3>Report Processing</h3>
                  <p>Your vehicle history report is being generated. This typically takes 1-3 minutes.</p>
                  <div className={styles.estimatedTime}>
                    <FaClock className="inline mr-1" />
                    Estimated processing time: 1-3 minutes
                  </div>
                </div>
              </div>

              <div className={styles.step}>
                <div className={styles.stepNumber}>2</div>
                <div className={styles.stepContent}>
                  <h3>Email Notification</h3>
                  <p>You'll receive an email at <strong>{paymentDetails?.customerEmail}</strong> when your report is ready.</p>
                  <div className={styles.emailNote}>
                    <FaEnvelope className="inline mr-1" />
                    Check your spam folder if you don't see the email
                  </div>
                </div>
              </div>

              <div className={styles.step}>
                <div className={styles.stepNumber}>3</div>
                <div className={styles.stepContent}>
                  <h3>Download Your Report</h3>
                  <p>Click the download link in your email or return to this page to access your report.</p>
                  <div className={styles.reportAccess}>
                    <FaFileAlt className="inline mr-1" />
                    Report will be available for 30 days
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.reportStatus}>
            <h2 className={styles.statusTitle}>Current Status</h2>

            {reportStatus === 'processing' && (
              <div className={styles.statusProcessing}>
                <FaSpinner className={`${styles.statusIcon} animate-spin`} />
                <div className={styles.statusContent}>
                  <h3>Processing Your Report</h3>
                  <p>
                    We're generating your vehicle history report. This usually takes 1-2 minutes.
                    You'll receive an email notification when it's ready.
                  </p>
                  <div className={styles.processingTimer}>
                    <FaClock className={styles.timerIcon} />
                    <span>Estimated time: 1-2 minutes</span>
                  </div>
                </div>
              </div>
            )}

            {reportStatus === 'ready' && (
              <div className={styles.statusReady}>
                <FaCheckCircle className={styles.statusIcon} />
                <div className={styles.statusContent}>
                  <h3>Report Ready!</h3>
                  <p>Your vehicle history report is now available for download.</p>
                  <div className={styles.actionButtons}>
                    <button onClick={downloadReport} className={styles.downloadButton}>
                      <FaDownload className={styles.buttonIcon} />
                      Download Report
                    </button>
                  </div>
                </div>
              </div>
            )}

            {reportStatus === 'error' && (
              <div className={styles.statusError}>
                <FaExclamationTriangle className={styles.statusIcon} />
                <div className={styles.statusContent}>
                  <h3>Report Processing Delayed</h3>
                  <p>
                    Your report is taking longer than expected to process. 
                    You'll receive an email notification when it's ready, or contact our support team.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className={styles.emailNotification}>
            <FaEnvelope className={styles.emailIcon} />
            <div className={styles.emailContent}>
              <h3>Email Confirmation</h3>
              <p>
                A confirmation email has been sent to <strong>{paymentDetails?.customerEmail}</strong>
                with your payment receipt and report download link.
              </p>
            </div>
          </div>

          <div className={styles.supportSection}>
            <h2 className={styles.detailsTitle}>
              <FaEnvelope className="inline mr-2" />
              Need Help?
            </h2>
            <div className={styles.supportContent}>
              <p>If you have any questions about your order or need assistance, our support team is here to help:</p>

              <div className={styles.supportOptions}>
                <div className={styles.supportOption}>
                  <div className={styles.supportIcon}>
                    <FaEnvelope />
                  </div>
                  <div className={styles.supportDetails}>
                    <h4>Email Support</h4>
                    <p>support@vinclearance.com</p>
                    <span className={styles.responseTime}>Response within 24 hours</span>
                  </div>
                </div>

                <div className={styles.supportOption}>
                  <div className={styles.supportIcon}>
                    <FaHome />
                  </div>
                  <div className={styles.supportDetails}>
                    <h4>Help Center</h4>
                    <p>Visit our FAQ and knowledge base</p>
                    <Link href="/help" className={styles.supportLink}>
                      Browse Help Articles
                    </Link>
                  </div>
                </div>

                <div className={styles.supportOption}>
                  <div className={styles.supportIcon}>
                    <FaClock />
                  </div>
                  <div className={styles.supportDetails}>
                    <h4>Business Hours</h4>
                    <p>Monday - Friday: 9 AM - 6 PM EST</p>
                    <p>Saturday: 10 AM - 4 PM EST</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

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
  );
}

function PaymentSuccessLoading() {
  return (
    <div className={styles.successPage}>
      <div className="container mx-auto px-4">
        <div className={styles.loadingContainer}>
          <FaSpinner className="animate-spin text-4xl text-blue-600 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Verifying Payment</h2>
          <p className="text-gray-600">Please wait while we confirm your payment...</p>
        </div>
      </div>
    </div>
  );
}

function PaymentSuccessError({ error }: { error: string }) {
  return (
    <div className={styles.successPage}>
      <div className="container mx-auto px-4">
        <div className={styles.errorContainer}>
          <FaExclamationTriangle className="text-4xl text-red-600 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Payment Verification Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="flex gap-4">
            <Link href="/" className={styles.homeButton}>
              Return to Home
            </Link>
            <Link href="/support" className={styles.supportButton}>
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<PaymentSuccessLoading />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
