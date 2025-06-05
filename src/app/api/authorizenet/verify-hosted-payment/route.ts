import { NextRequest, NextResponse } from 'next/server';

/**
 * Verify Authorize.Net Accept Hosted Payment
 * This verifies the payment after user returns from Authorize.Net's hosted checkout
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, transactionId } = body;

    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Payment token is required'
      }, { status: 400 });
    }

    // Get Authorize.Net credentials from environment
    const apiLoginId = process.env.AUTHORIZENET_API_LOGIN_ID;
    const transactionKey = process.env.AUTHORIZENET_TRANSACTION_KEY;
    const environment = process.env.AUTHORIZENET_ENVIRONMENT || 'sandbox';

    if (!apiLoginId || !transactionKey) {
      console.error('Authorize.Net credentials not configured');
      return NextResponse.json({
        success: false,
        error: 'Payment system configuration error'
      }, { status: 500 });
    }

    // Determine API endpoint based on environment
    const apiEndpoint = environment === 'production'
      ? 'https://api.authorize.net/xml/v1/request.api'
      : 'https://apitest.authorize.net/xml/v1/request.api';

    // Get hosted payment page details
    const hostedPaymentRequest = {
      getHostedPaymentPageRequest: {
        merchantAuthentication: {
          name: apiLoginId,
          transactionKey: transactionKey
        },
        token: token
      }
    };

    console.log('Verifying Authorize.Net hosted payment:', {
      token,
      transactionId,
      environment
    });

    // Make request to Authorize.Net API to get payment details
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(hostedPaymentRequest)
    });

    const result = await response.json();

    if (result.messages?.resultCode === 'Ok') {
      // Payment was successful
      const paymentData = {
        paymentId: result.transactionResponse?.transId || transactionId,
        transactionId: result.transactionResponse?.transId || transactionId,
        amount: result.transactionResponse?.authAmount || '0.00',
        currency: 'USD',
        status: 'completed',
        authCode: result.transactionResponse?.authCode,
        avsResultCode: result.transactionResponse?.avsResultCode,
        cvvResultCode: result.transactionResponse?.cvvResultCode,
        accountNumber: result.transactionResponse?.accountNumber,
        accountType: result.transactionResponse?.accountType,
        responseCode: result.transactionResponse?.responseCode,
        messageCode: result.transactionResponse?.messages?.[0]?.code,
        description: result.transactionResponse?.messages?.[0]?.description
      };

      // Here you would typically:
      // 1. Update your database with the payment confirmation
      // 2. Generate and deliver the report to the customer
      // 3. Send confirmation emails
      
      console.log('Payment verified successfully:', paymentData);

      return NextResponse.json({
        success: true,
        data: paymentData
      });

    } else {
      // Payment failed or was declined
      const errorMessage = result.messages?.message?.[0]?.text || 'Payment verification failed';
      console.error('Authorize.Net payment verification failed:', result);

      return NextResponse.json({
        success: false,
        error: errorMessage,
        details: result.transactionResponse?.errors?.[0]?.errorText
      }, { status: 400 });
    }

  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}
