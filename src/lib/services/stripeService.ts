/**
 * Stripe Payment Gateway Service
 *
 * This service handles interactions with the Stripe payment gateway API.
 */

import { getStripeServer, formatAmountForStripe, formatAmountFromStripe } from '@/lib/stripe/client';
import type Stripe from 'stripe';
import { secureLog, secureError, createSafePaymentLog, createSafeTransactionLog } from '@/lib/utils/secureLogging';

// Payment request interface (compatible with existing system)
export interface StripePaymentRequest {
  amount: number;
  currency: string;
  cardNumber: string;
  cardCode: string;
  expirationDate: string;
  firstName: string;
  lastName: string;
  email: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
  description: string;
  invoiceNumber?: string;
  reportId: string;
  userId: number;
}

// Payment response interface (compatible with existing system)
export interface StripePaymentResponse {
  status: boolean;
  message: string;
  error?: string;
  data?: {
    transactionId: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    status: string;
    clientSecret?: string;
  };
}

/**
 * Enhanced error message mapping for Stripe responses with specific card status handling
 */
function mapStripeError(error: Stripe.StripeError): string {
  const errorCode = error.code;
  const errorMessage = error.message?.toLowerCase() || '';

  // Card activation and status errors
  if (errorCode === 'card_declined') {
    const declineCode = error.decline_code;

    switch (declineCode) {
      case 'card_not_supported':
      case 'card_velocity_exceeded':
      case 'currency_not_supported':
        return 'Your card was not activated.';
      case 'expired_card':
        return 'Your card has expired. Please use a different card.';
      case 'insufficient_funds':
        return 'Your card has insufficient funds. Please use a different card.';
      case 'lost_card':
      case 'stolen_card':
        return 'Your card has been blocked. Please contact your bank.';
      case 'pickup_card':
      case 'restricted_card':
        return 'Your card has been restricted. Please contact your bank.';
      case 'revocation_of_all_authorizations':
      case 'revocation_of_authorization':
        return 'Your card authorization has been revoked. Please use a different card.';
      case 'security_violation':
        return 'Security violation detected. Please try again or use a different card.';
      case 'service_not_allowed':
        return 'This service is not allowed for your card. Please use a different card.';
      case 'transaction_not_allowed':
        return 'This transaction is not allowed. Please contact your bank.';
      default:
        return 'Your payment was declined. Please check your card details or try a different card.';
    }
  }

  // Invalid card details
  if (errorCode === 'incorrect_number' || errorMessage.includes('invalid number')) {
    return 'Please enter a valid card number.';
  }

  if (errorCode === 'invalid_expiry_month' || errorCode === 'invalid_expiry_year' ||
      errorMessage.includes('invalid expiry') || errorMessage.includes('expired')) {
    return 'Please enter a valid expiry date.';
  }

  if (errorCode === 'incorrect_cvc' || errorMessage.includes('invalid cvc') ||
      errorMessage.includes('incorrect cvc')) {
    return 'Please enter a valid CVV code.';
  }

  // Processing errors
  if (errorCode === 'processing_error') {
    return 'There was an error processing your payment. Please try again.';
  }

  if (errorCode === 'rate_limit') {
    return 'Too many requests. Please wait a moment and try again.';
  }

  // Network/API errors
  if (errorCode === 'api_connection_error' || errorCode === 'api_error') {
    return 'Unable to connect to payment processor. Please try again.';
  }

  // Default fallback
  return error.message || 'Payment processing failed. Please check your card details and try again.';
}

/**
 * Stripe Service for handling payment gateway operations
 */
export const stripeService = {
  /**
   * Process a credit card payment with Stripe
   * @param paymentData - Payment data to send to Stripe
   * @returns Payment response with transaction details
   */
  async processPayment(paymentData: StripePaymentRequest): Promise<StripePaymentResponse> {
    try {
      // SECURITY: Use secure logging that masks sensitive payment data
      secureLog('Processing Stripe payment (with test token support):', createSafePaymentLog(paymentData));

      const stripe = getStripeServer();

      // Convert amount to cents for Stripe
      const amountInCents = formatAmountForStripe(paymentData.amount, paymentData.currency);

      // Check if we're in test mode
      const isTestMode = process.env.STRIPE_ENVIRONMENT === 'test' || process.env.NODE_ENV === 'development';
      const cleanCardNumber = paymentData.cardNumber.replace(/\s+/g, '');

      let paymentMethod;

      if (isTestMode) {
        // In test mode, use predefined test tokens to avoid raw card data issues
        secureLog('Using Stripe test mode with predefined test tokens...');

        // Map common test card numbers to their corresponding test tokens
        const testTokens: { [key: string]: string } = {
          '4242424242424242': 'tok_visa', // Visa
          '4000056655665556': 'tok_visa_debit', // Visa (debit)
          '5555555555554444': 'tok_mastercard', // Mastercard
          '2223003122003222': 'tok_mastercard', // Mastercard (2-series)
          '5200828282828210': 'tok_mastercard_debit', // Mastercard (debit)
          '5105105105105100': 'tok_mastercard_prepaid', // Mastercard (prepaid)
          '378282246310005': 'tok_amex', // American Express
          '371449635398431': 'tok_amex', // American Express
          '6011111111111117': 'tok_discover', // Discover
          '6011000990139424': 'tok_discover', // Discover
          '3056930009020004': 'tok_diners', // Diners Club
          '30569309025904': 'tok_diners', // Diners Club (14 digit)
          '3566002020360505': 'tok_jcb', // JCB
          '4000000000000002': 'tok_chargeDeclined', // Generic decline
          '4000000000009995': 'tok_chargeDeclinedInsufficientFunds', // Insufficient funds
          '4000000000009987': 'tok_chargeDeclinedLostCard', // Lost card
          '4000000000009979': 'tok_chargeDeclinedStolenCard', // Stolen card
          '4111111111111111': 'tok_visa', // Another common Visa test number
        };

        // SECURITY: Never log actual card numbers - use masked version
        secureLog('Processing card number:', { cardLast4: `****-${cleanCardNumber.slice(-4)}` });

        // Get the appropriate test token
        let testToken = testTokens[cleanCardNumber];

        if (!testToken) {
          // Default to Visa token for any unrecognized test card
          secureLog('Using default Visa test token for unrecognized card number');
          testToken = 'tok_visa';
        }

        secureLog('Using test token:', testToken);

        // Create payment method from predefined test token
        paymentMethod = await stripe.paymentMethods.create({
          type: 'card',
          card: { token: testToken },
          billing_details: {
            name: `${paymentData.firstName} ${paymentData.lastName}`,
            email: paymentData.email,
            phone: paymentData.phone,
            address: {
              line1: paymentData.address || '123 Test St',
              city: paymentData.city || 'Test City',
              state: paymentData.state || 'CA',
              postal_code: paymentData.zip || '12345',
              country: paymentData.country || 'US',
            },
          },
        });
      } else {
        // In production mode, use direct card creation (requires raw card data API access)
        // Parse expiration date (handle both MM/YY and MM/YYYY formats)
        const expParts = paymentData.expirationDate.split('/');
        const expMonth = parseInt(expParts[0], 10);
        let expYear = parseInt(expParts[1], 10);

        // Convert 2-digit year to 4-digit year if needed
        if (expYear < 100) {
          expYear = 2000 + expYear;
        }

        paymentMethod = await stripe.paymentMethods.create({
          type: 'card',
          card: {
            number: cleanCardNumber,
            exp_month: expMonth,
            exp_year: expYear,
            cvc: paymentData.cardCode,
          },
          billing_details: {
            name: `${paymentData.firstName} ${paymentData.lastName}`,
            email: paymentData.email,
            phone: paymentData.phone,
            address: {
              line1: paymentData.address,
              city: paymentData.city,
              state: paymentData.state,
              postal_code: paymentData.zip,
              country: paymentData.country || 'US',
            },
          },
        });
      }

      secureLog('Payment method created:', { paymentMethodId: paymentMethod.id });

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: paymentData.currency.toLowerCase(),
        payment_method: paymentMethod.id,
        confirmation_method: 'manual',
        confirm: true,
        return_url: `${process.env.NEXTAUTH_URL}/payment/success`,
        description: paymentData.description,
        metadata: {
          reportId: paymentData.reportId,
          userId: paymentData.userId.toString(),
          invoiceNumber: paymentData.invoiceNumber || '',
          customerName: `${paymentData.firstName} ${paymentData.lastName}`,
          customerEmail: paymentData.email,
        },
        receipt_email: paymentData.email,
      });

      secureLog('Stripe payment intent created:', createSafeTransactionLog({
        success: paymentIntent.status === 'succeeded',
        transactionId: paymentIntent.id,
        status: paymentIntent.status,
        amount: formatAmountFromStripe(paymentIntent.amount, paymentData.currency),
        currency: paymentData.currency,
      }));

      // Check if payment requires additional action
      if (paymentIntent.status === 'requires_action' || paymentIntent.status === 'requires_source_action') {
        return {
          status: false,
          message: 'Payment requires additional authentication',
          error: 'Payment requires additional authentication. Please complete the verification.',
          data: {
            transactionId: paymentIntent.id,
            paymentIntentId: paymentIntent.id,
            amount: formatAmountFromStripe(paymentIntent.amount, paymentData.currency),
            currency: paymentData.currency,
            status: paymentIntent.status,
            clientSecret: paymentIntent.client_secret || undefined,
          },
        };
      }

      // Check if payment succeeded
      if (paymentIntent.status === 'succeeded') {
        return {
          status: true,
          message: 'Payment processed successfully',
          data: {
            transactionId: paymentIntent.id,
            paymentIntentId: paymentIntent.id,
            amount: formatAmountFromStripe(paymentIntent.amount, paymentData.currency),
            currency: paymentData.currency,
            status: paymentIntent.status,
          },
        };
      }

      // Payment failed
      return {
        status: false,
        message: 'Payment failed',
        error: `Payment failed with status: ${paymentIntent.status}`,
      };

    } catch (error: any) {
      secureError('Stripe payment processing error:', {
        error: error.message || 'Unknown error',
        type: error.type,
        code: error.code,
        amount: paymentData.amount,
        currency: paymentData.currency,
        reportId: paymentData.reportId,
      });

      // Handle Stripe-specific errors
      if (error.type === 'StripeCardError' || error.type === 'StripeInvalidRequestError') {
        const errorMessage = mapStripeError(error);
        return {
          status: false,
          message: 'Payment failed',
          error: errorMessage,
        };
      }

      // Handle other errors
      return {
        status: false,
        message: 'Payment processing failed',
        error: 'An unexpected error occurred. Please try again.',
      };
    }
  },

  /**
   * Retrieve payment intent details
   */
  async getPaymentIntent(paymentIntentId: string) {
    try {
      const stripe = getStripeServer();
      return await stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      secureError('Error retrieving payment intent:', {
        paymentIntentId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },

  /**
   * Create a refund for a payment
   */
  async createRefund(paymentIntentId: string, amount?: number, reason?: string) {
    try {
      const stripe = getStripeServer();
      const refundData: any = {
        payment_intent: paymentIntentId,
      };

      if (amount) {
        refundData.amount = formatAmountForStripe(amount);
      }

      if (reason) {
        refundData.reason = reason;
      }

      return await stripe.refunds.create(refundData);
    } catch (error) {
      secureError('Error creating refund:', {
        paymentIntentId,
        amount,
        reason,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string, secret: string): any {
    try {
      const stripe = getStripeServer();
      return stripe.webhooks.constructEvent(payload, signature, secret);
    } catch (error) {
      secureError('Webhook signature verification failed:', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },
};

export default stripeService;
