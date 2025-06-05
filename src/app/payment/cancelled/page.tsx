'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  FaTimesCircle, 
  FaHome,
  FaArrowLeft,
  FaQuestionCircle
} from 'react-icons/fa';
import styles from './cancelled.module.css';

function PaymentCancelledContent() {
  const searchParams = useSearchParams();
  const reportId = searchParams.get('reportId');

  return (
    <div className={styles.cancelledPage}>
      <div className="container mx-auto px-4">
        <div className={styles.cancelledContainer}>
          <div className={styles.cancelledHeader}>
            <FaTimesCircle className={styles.cancelledIcon} />
            <h1 className={styles.cancelledTitle}>Payment Cancelled</h1>
            <p className={styles.cancelledSubtitle}>
              Your payment was cancelled and no charges were made to your account.
            </p>
          </div>

          <div className={styles.cancelledContent}>
            <div className={styles.infoSection}>
              <h2 className={styles.infoTitle}>What happened?</h2>
              <p className={styles.infoText}>
                You cancelled the payment process before completing your purchase. 
                No charges have been made to your payment method.
              </p>
            </div>

            <div className={styles.optionsSection}>
              <h2 className={styles.optionsTitle}>What would you like to do next?</h2>
              
              <div className={styles.optionsList}>
                <div className={styles.option}>
                  <div className={styles.optionIcon}>
                    <FaArrowLeft />
                  </div>
                  <div className={styles.optionContent}>
                    <h3>Try Again</h3>
                    <p>Return to complete your vehicle history report purchase.</p>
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
                    <FaHome />
                  </div>
                  <div className={styles.optionContent}>
                    <h3>Return Home</h3>
                    <p>Go back to our homepage to explore our services.</p>
                    <Link 
                      href="/"
                      className={styles.optionButton}
                    >
                      Go to Homepage
                    </Link>
                  </div>
                </div>

                <div className={styles.option}>
                  <div className={styles.optionIcon}>
                    <FaQuestionCircle />
                  </div>
                  <div className={styles.optionContent}>
                    <h3>Need Help?</h3>
                    <p>Contact our support team if you experienced any issues.</p>
                    <Link 
                      href="/support"
                      className={styles.optionButton}
                    >
                      Contact Support
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.faqSection}>
              <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>
              
              <div className={styles.faqList}>
                <div className={styles.faqItem}>
                  <h3>Was I charged for the cancelled payment?</h3>
                  <p>
                    No, you were not charged. When you cancel a payment before completion, 
                    no charges are made to your payment method.
                  </p>
                </div>

                <div className={styles.faqItem}>
                  <h3>Can I use a different payment method?</h3>
                  <p>
                    Yes, you can restart the payment process and use any supported payment method 
                    including different credit cards or payment options.
                  </p>
                </div>

                <div className={styles.faqItem}>
                  <h3>How long is my report request valid?</h3>
                  <p>
                    Your report request remains valid for 24 hours. After that, you'll need to 
                    start a new request with the vehicle's VIN number.
                  </p>
                </div>

                <div className={styles.faqItem}>
                  <h3>What if I continue to have payment issues?</h3>
                  <p>
                    If you're experiencing persistent payment issues, please contact our support team. 
                    We're here to help you complete your purchase successfully.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.actionSection}>
            <div className={styles.primaryActions}>
              {reportId ? (
                <Link 
                  href={`/get-report?reportId=${reportId}`}
                  className={styles.primaryButton}
                >
                  Try Payment Again
                </Link>
              ) : (
                <Link 
                  href="/get-report"
                  className={styles.primaryButton}
                >
                  Start New Report
                </Link>
              )}
              <Link 
                href="/"
                className={styles.secondaryButton}
              >
                Return to Homepage
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentCancelledLoading() {
  return (
    <div className={styles.cancelledPage}>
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

export default function PaymentCancelled() {
  return (
    <Suspense fallback={<PaymentCancelledLoading />}>
      <PaymentCancelledContent />
    </Suspense>
  );
}
