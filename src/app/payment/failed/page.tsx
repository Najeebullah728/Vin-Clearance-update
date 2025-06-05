'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  FaTimesCircle, 
  FaExclamationTriangle, 
  FaArrowLeft, 
  FaEnvelope, 
  FaHome,
  FaCreditCard,
  FaQuestionCircle
} from 'react-icons/fa';
import styles from './failed.module.css';

interface FailureReason {
  code: string;
  message: string;
  suggestion: string;
}

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const [failureDetails, setFailureDetails] = useState<FailureReason | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const paymentIntentId = searchParams.get('payment_intent');
    const errorCode = searchParams.get('error_code');
    const reportIdParam = searchParams.get('reportId');

    setReportId(reportIdParam);

    // Determine failure reason based on error code or other parameters
    const reason = getFailureReason(errorCode);
    setFailureDetails(reason);
  }, [searchParams]);

  const getFailureReason = (errorCode: string | null): FailureReason => {
    switch (errorCode) {
      case 'card_declined':
        return {
          code: 'card_declined',
          message: 'Your card was declined',
          suggestion: 'Please try a different payment method or contact your bank.'
        };
      case 'insufficient_funds':
        return {
          code: 'insufficient_funds',
          message: 'Insufficient funds',
          suggestion: 'Please check your account balance or try a different card.'
        };
      case 'expired_card':
        return {
          code: 'expired_card',
          message: 'Your card has expired',
          suggestion: 'Please use a different card or update your payment information.'
        };
      case 'processing_error':
        return {
          code: 'processing_error',
          message: 'Payment processing error',
          suggestion: 'This is usually temporary. Please try again in a few minutes.'
        };
      default:
        return {
          code: 'unknown',
          message: 'Payment could not be processed',
          suggestion: 'Please try again or contact our support team for assistance.'
        };
    }
  };

  return (
    <div className={styles.failedPage}>
      <div className="container mx-auto px-4">
        <div className={styles.failedContainer}>
          <div className={styles.failedHeader}>
            <FaTimesCircle className={styles.failedIcon} />
            <h1 className={styles.failedTitle}>Payment Failed</h1>
            <p className={styles.failedSubtitle}>
              We were unable to process your payment. No charges have been made to your account.
            </p>
          </div>

          {failureDetails && (
            <div className={styles.failureDetails}>
              <h2 className={styles.detailsTitle}>
                <FaExclamationTriangle className="inline mr-2" />
                What happened?
              </h2>
              <div className={styles.failureInfo}>
                <div className={styles.failureMessage}>
                  <strong>Reason:</strong> {failureDetails.message}
                </div>
                <div className={styles.failureSuggestion}>
                  <strong>Suggestion:</strong> {failureDetails.suggestion}
                </div>
              </div>
            </div>
          )}

          <div className={styles.nextSteps}>
            <h2 className={styles.detailsTitle}>
              <FaQuestionCircle className="inline mr-2" />
              What can you do next?
            </h2>
            
            <div className={styles.optionsList}>
              <div className={styles.option}>
                <div className={styles.optionIcon}>
                  <FaArrowLeft />
                </div>
                <div className={styles.optionContent}>
                  <h3>Try Again</h3>
                  <p>Return to complete your vehicle history report purchase with a different payment method.</p>
                  {reportId ? (
                    <Link 
                      href={`/get-report?reportId=${reportId}`}
                      className={styles.optionButton}
                    >
                      Complete Purchase
                    </Link>
                  ) : (
                    <Link 
                      href="/get-report"
                      className={styles.optionButton}
                    >
                      Start New Report
                    </Link>
                  )}
                </div>
              </div>

              <div className={styles.option}>
                <div className={styles.optionIcon}>
                  <FaCreditCard />
                </div>
                <div className={styles.optionContent}>
                  <h3>Check Payment Method</h3>
                  <p>Verify your card details, expiration date, and billing address are correct.</p>
                  <div className={styles.paymentTips}>
                    <ul>
                      <li>Ensure your card has sufficient funds</li>
                      <li>Check if your card supports online transactions</li>
                      <li>Verify the billing address matches your card</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className={styles.option}>
                <div className={styles.optionIcon}>
                  <FaEnvelope />
                </div>
                <div className={styles.optionContent}>
                  <h3>Contact Support</h3>
                  <p>Our support team can help resolve payment issues and process your order manually.</p>
                  <div className={styles.supportInfo}>
                    <p><strong>Email:</strong> support@vinclearance.com</p>
                    <p><strong>Hours:</strong> Monday-Friday, 9 AM - 6 PM EST</p>
                  </div>
                  <Link href="/support" className={styles.optionButton}>
                    Contact Support
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.securityNote}>
            <h3>Security Notice</h3>
            <p>
              Your payment information is secure and was not stored. All transactions are processed 
              through Stripe's secure payment platform with industry-standard encryption.
            </p>
          </div>

          <div className={styles.actionSection}>
            <Link href="/" className={styles.homeButton}>
              <FaHome className={styles.buttonIcon} />
              Return to Home
            </Link>
            <Link href="/get-report" className={styles.retryButton}>
              Try Again
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentFailedLoading() {
  return (
    <div className={styles.failedPage}>
      <div className="container mx-auto px-4">
        <div className={styles.loadingContainer}>
          <div className="animate-pulse">
            <div className="w-16 h-16 bg-gray-300 rounded-full mx-auto mb-4"></div>
            <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-96 mx-auto"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailed() {
  return (
    <Suspense fallback={<PaymentFailedLoading />}>
      <PaymentFailedContent />
    </Suspense>
  );
}
