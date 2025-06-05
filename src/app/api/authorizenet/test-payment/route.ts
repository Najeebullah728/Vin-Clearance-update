import { NextRequest, NextResponse } from 'next/server';
import { authorizeNetService } from '@/lib/services/authorizeNetService';
import { secureLog, secureError } from '@/lib/utils/secureLogging';

/**
 * POST /api/authorizenet/test-payment
 * Test a simple payment transaction to diagnose issues
 */
export async function POST(request: NextRequest) {
  try {
    secureLog('Testing Authorize.Net payment transaction...');

    // Test payment data with minimal required fields
    const testPaymentData = {
      reportId: 999,
      amount: 1.00, // $1.00 test amount
      currency: 'USD',
      cardNumber: '4111111111111111', // Visa test card
      expirationMonth: '12',
      expirationYear: '2025',
      cardCode: '123',
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      phone: '555-1234',
      address: '123 Test St',
      city: 'Test City',
      state: 'NY',
      zip: '12345',
      country: 'US',
      userId: 1
    };

    secureLog('Attempting test payment with data:', {
      amount: testPaymentData.amount,
      currency: testPaymentData.currency,
      cardLast4: testPaymentData.cardNumber.slice(-4),
      reportId: testPaymentData.reportId
    });

    // Process the test payment
    const result = await authorizeNetService.processPayment(testPaymentData);

    secureLog('Test payment result:', {
      success: result.success,
      errorType: result.errorType,
      hasTransactionId: !!result.transactionId,
      hasAuthCode: !!result.authCode
    });

    return NextResponse.json({
      success: true,
      data: {
        testResult: result.success,
        error: result.error,
        errorType: result.errorType,
        userFriendlyError: result.userFriendlyError,
        transactionId: result.transactionId,
        authCode: result.authCode,
        responseCode: result.responseCode,
        retryable: result.retryable,
        details: result.details
      }
    });

  } catch (error) {
    secureError('Error testing Authorize.Net payment:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json({
      success: false,
      error: 'Test payment failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
