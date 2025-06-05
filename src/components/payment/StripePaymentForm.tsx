'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  PaymentElement,
  AddressElement,
  useStripe,
  useElements,
  PaymentElementChangeEvent,
  StripePaymentElementChangeEvent
} from '@stripe/react-stripe-js';
import {
  FaLock,
  FaSpinner,
  FaShieldAlt,
  FaCreditCard,
  FaExclamationTriangle,
  FaCheckCircle,
  FaInfoCircle,
  FaGlobe,
  FaUserShield
} from 'react-icons/fa';
import { PaymentIntent, StripeError } from '@stripe/stripe-js';
import styles from './StripePaymentForm.module.css';

// Enhanced TypeScript interfaces
interface PaymentFormProps {
  clientSecret: string;
  amount: number;
  currency: string;
  onSuccess: (paymentIntent: PaymentIntent) => void;
  onError: (error: string) => void;
  customerInfo: {
    email: string;
    name: string;
  };
  locale?: string;
  enableBillingAddress?: boolean;
  enableSavePaymentMethod?: boolean;
}

interface PaymentState {
  isLoading: boolean;
  isComplete: boolean;
  isProcessing: boolean;
  error: string;
  paymentElementReady: boolean;
  addressElementReady: boolean;
  cardBrand: string | null;
  last4: string | null;
}

interface SecurityFeatures {
  sslEnabled: boolean;
  pciCompliant: boolean;
  fraudProtection: boolean;
  dataEncryption: boolean;
}

const StripePaymentForm: React.FC<PaymentFormProps> = ({
  clientSecret,
  amount,
  currency,
  onSuccess,
  onError,
  customerInfo,
  locale = 'auto',
  enableBillingAddress = true,
  enableSavePaymentMethod = false
}) => {
  const stripe = useStripe();
  const elements = useElements();

  // Enhanced state management
  const [paymentState, setPaymentState] = useState<PaymentState>({
    isLoading: false,
    isComplete: false,
    isProcessing: false,
    error: '',
    paymentElementReady: false,
    addressElementReady: false,
    cardBrand: null,
    last4: null,
  });

  // Security features status
  const securityFeatures: SecurityFeatures = {
    sslEnabled: typeof window !== 'undefined' && window.location.protocol === 'https:',
    pciCompliant: true,
    fraudProtection: true,
    dataEncryption: true,
  };

  // Enhanced utility functions
  const formatAmount = useCallback((amount: number, currency: string) => {
    return new Intl.NumberFormat(locale === 'auto' ? undefined : locale, {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, [locale]);

  const updatePaymentState = useCallback((updates: Partial<PaymentState>) => {
    setPaymentState(prev => ({ ...prev, ...updates }));
  }, []);

  const handleError = useCallback((error: string) => {
    updatePaymentState({ error, isLoading: false, isProcessing: false });
    onError(error);
  }, [onError, updatePaymentState]);

  // Enhanced payment element change handler
  const handlePaymentElementChange = useCallback((event: StripePaymentElementChangeEvent) => {
    if (event.error) {
      updatePaymentState({ error: event.error.message || 'Please check your payment details.' });
    } else {
      updatePaymentState({ error: '' });
    }

    // Extract card information if available
    if (event.value?.type === 'card') {
      updatePaymentState({
        cardBrand: event.value.brand || null,
        last4: event.value.last4 || null,
      });
    }
  }, [updatePaymentState]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // Enhanced validation
    if (!stripe || !elements) {
      handleError('Payment system is not ready. Please refresh the page and try again.');
      return;
    }

    if (!paymentState.paymentElementReady) {
      handleError('Payment form is still loading. Please wait a moment and try again.');
      return;
    }

    updatePaymentState({ isLoading: true, isProcessing: true, error: '' });

    try {
      // Step 1: Submit the payment elements to validate
      const { error: submitError } = await elements.submit();
      if (submitError) {
        handleError(submitError.message || 'Please check your payment details and try again.');
        return;
      }

      // Step 2: Confirm the payment with enhanced parameters
      const confirmParams = {
        return_url: `${window.location.origin}/payment/success`,
        receipt_email: customerInfo.email,
        payment_method_data: {
          billing_details: {
            name: customerInfo.name,
            email: customerInfo.email,
          },
        },
      };

      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams,
        redirect: 'if_required',
      });

      // Step 3: Handle the payment result with detailed error handling
      if (confirmError) {
        let errorMessage = 'Payment failed. Please try again.';

        switch (confirmError.type) {
          case 'card_error':
            errorMessage = confirmError.message || 'Your card was declined. Please try a different payment method.';
            break;
          case 'validation_error':
            errorMessage = confirmError.message || 'Please check your payment details and try again.';
            break;
          case 'api_connection_error':
            errorMessage = 'Network error. Please check your connection and try again.';
            break;
          case 'api_error':
            errorMessage = 'Payment processing error. Please try again in a few moments.';
            break;
          case 'authentication_error':
            errorMessage = 'Authentication failed. Please refresh the page and try again.';
            break;
          case 'rate_limit_error':
            errorMessage = 'Too many requests. Please wait a moment and try again.';
            break;
          default:
            errorMessage = confirmError.message || 'An unexpected error occurred. Please try again.';
        }

        handleError(errorMessage);
        return;
      }

      // Step 4: Handle successful payment
      if (paymentIntent) {
        switch (paymentIntent.status) {
          case 'succeeded':
            updatePaymentState({ isComplete: true, isLoading: false, isProcessing: false });
            onSuccess(paymentIntent);
            break;
          case 'requires_action':
            updatePaymentState({ isLoading: false, isProcessing: false });
            handleError('Additional authentication is required. Please follow the prompts to complete your payment.');
            break;
          case 'requires_payment_method':
            updatePaymentState({ isLoading: false, isProcessing: false });
            handleError('Your payment method was declined. Please try a different payment method.');
            break;
          case 'processing':
            updatePaymentState({ isLoading: false, isProcessing: true });
            // Keep checking status or show processing message
            break;
          default:
            updatePaymentState({ isLoading: false, isProcessing: false });
            handleError('Payment could not be processed. Please try again.');
        }
      } else {
        handleError('Payment processing failed. Please try again.');
      }

    } catch (err: any) {
      console.error('Payment processing error:', err);
      let errorMessage = 'An unexpected error occurred. Please try again.';

      if (err.message) {
        errorMessage = err.message;
      }

      handleError(errorMessage);
    }
  };

  // Enhanced payment element options
  const paymentElementOptions = {
    layout: 'tabs' as const,
    paymentMethodOrder: ['card', 'apple_pay', 'google_pay', 'link'],
    fields: {
      billingDetails: enableBillingAddress ? {
        name: 'auto',
        email: 'auto',
        phone: 'auto',
        address: {
          country: 'auto',
          line1: 'auto',
          line2: 'auto',
          city: 'auto',
          state: 'auto',
          postalCode: 'auto',
        },
      } : 'never',
    },
    terms: {
      card: 'auto',
      applePay: 'auto',
      googlePay: 'auto',
    },
    wallets: {
      applePay: 'auto',
      googlePay: 'auto',
    },
    defaultValues: {
      billingDetails: {
        name: customerInfo.name,
        email: customerInfo.email,
      },
    },
  };

  // Success state component
  if (paymentState.isComplete) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successAnimation}>
          <FaCheckCircle className={styles.successIcon} />
        </div>
        <h3 className={styles.successTitle}>Payment Successful!</h3>
        <p className={styles.successMessage}>
          Your payment of {formatAmount(amount, currency)} has been processed successfully.
        </p>
        <div className={styles.successDetails}>
          {paymentState.cardBrand && paymentState.last4 && (
            <p className={styles.paymentMethodInfo}>
              <FaCreditCard className={styles.cardIcon} />
              {paymentState.cardBrand.toUpperCase()} ending in {paymentState.last4}
            </p>
          )}
          <p className={styles.redirectMessage}>
            You will be redirected to your report shortly...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.paymentForm}>
      {/* Enhanced Payment Header */}
      <div className={styles.paymentHeader}>
        <div className={styles.amountDisplay}>
          <span className={styles.amountLabel}>Total Amount:</span>
          <span className={styles.amountValue}>{formatAmount(amount, currency)}</span>
          {paymentState.cardBrand && (
            <span className={styles.paymentMethodPreview}>
              <FaCreditCard className={styles.cardIcon} />
              {paymentState.cardBrand.toUpperCase()}
              {paymentState.last4 && ` •••• ${paymentState.last4}`}
            </span>
          )}
        </div>

        {/* Enhanced Security Badges */}
        <div className={styles.securityBadges}>
          <div className={`${styles.securityBadge} ${securityFeatures.sslEnabled ? styles.active : styles.inactive}`}>
            <FaLock className={styles.securityIcon} />
            <span>SSL {securityFeatures.sslEnabled ? 'Secured' : 'Required'}</span>
          </div>
          <div className={`${styles.securityBadge} ${securityFeatures.pciCompliant ? styles.active : ''}`}>
            <FaShieldAlt className={styles.securityIcon} />
            <span>PCI Compliant</span>
          </div>
          <div className={`${styles.securityBadge} ${securityFeatures.fraudProtection ? styles.active : ''}`}>
            <FaUserShield className={styles.securityIcon} />
            <span>Fraud Protection</span>
          </div>
          <div className={`${styles.securityBadge} ${securityFeatures.dataEncryption ? styles.active : ''}`}>
            <FaGlobe className={styles.securityIcon} />
            <span>256-bit Encryption</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Payment Information Section */}
        <div className={styles.paymentSection}>
          <h3 className={styles.sectionTitle}>
            <FaCreditCard className={styles.sectionIcon} />
            Payment Information
            {!paymentState.paymentElementReady && (
              <FaSpinner className={`${styles.loadingIcon} animate-spin`} />
            )}
          </h3>

          <div className={styles.paymentElementContainer}>
            <PaymentElement
              options={paymentElementOptions}
              onReady={() => updatePaymentState({ paymentElementReady: true })}
              onChange={handlePaymentElementChange}
            />
          </div>

          {/* Processing State Indicator */}
          {paymentState.isProcessing && !paymentState.isLoading && (
            <div className={styles.processingMessage}>
              <FaSpinner className={`${styles.processingIcon} animate-spin`} />
              <span>Processing your payment securely...</span>
            </div>
          )}
        </div>

        {/* Enhanced Error Display */}
        {paymentState.error && (
          <div className={styles.errorMessage}>
            <FaExclamationTriangle className={styles.errorIcon} />
            <div className={styles.errorContent}>
              <span className={styles.errorText}>{paymentState.error}</span>
              <button
                type="button"
                onClick={() => updatePaymentState({ error: '' })}
                className={styles.errorDismiss}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Enhanced Submit Button */}
        <button
          type="submit"
          disabled={
            !stripe ||
            !elements ||
            paymentState.isLoading ||
            paymentState.isProcessing ||
            !paymentState.paymentElementReady
          }
          className={`${styles.submitButton} ${
            paymentState.isLoading || paymentState.isProcessing ? styles.loading : ''
          }`}
        >
          {paymentState.isLoading || paymentState.isProcessing ? (
            <>
              <FaSpinner className={`${styles.buttonIcon} animate-spin`} />
              {paymentState.isProcessing ? 'Processing Payment...' : 'Preparing Payment...'}
            </>
          ) : (
            <>
              <FaLock className={styles.buttonIcon} />
              Pay {formatAmount(amount, currency)}
            </>
          )}
        </button>

        {/* Enhanced Payment Footer */}
        <div className={styles.paymentFooter}>
          <div className={styles.securityInfo}>
            <div className={styles.securityNote}>
              <FaShieldAlt className={styles.footerIcon} />
              <span>
                Your payment information is encrypted and secure. We never store your card details.
              </span>
            </div>

            <div className={styles.complianceInfo}>
              <FaInfoCircle className={styles.infoIcon} />
              <span>
                This payment is processed securely by Stripe, a PCI DSS Level 1 certified payment processor.
              </span>
            </div>
          </div>

          {/* Accepted Payment Methods */}
          <div className={styles.acceptedMethods}>
            <span className={styles.methodsLabel}>Accepted payment methods:</span>
            <div className={styles.cardLogos}>
              <span className={styles.cardLogo} title="Visa">💳</span>
              <span className={styles.cardLogo} title="Mastercard">🏧</span>
              <span className={styles.cardLogo} title="American Express">💰</span>
              <span className={styles.cardLogo} title="Apple Pay">📱</span>
              <span className={styles.cardLogo} title="Google Pay">🌐</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default StripePaymentForm;
