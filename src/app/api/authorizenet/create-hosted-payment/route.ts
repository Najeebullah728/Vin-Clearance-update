import { NextRequest, NextResponse } from 'next/server';

/**
 * Create Authorize.Net Accept Hosted Payment Session
 * This creates a hosted payment page (like Stripe Checkout) where users are redirected to Authorize.Net's own checkout
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      reportId,
      amount,
      currency = 'USD',
      firstName,
      lastName,
      email,
      phone,
      userId
    } = body;

    // Validate required fields
    if (!reportId || !amount || !firstName || !lastName || !email) {
      return NextResponse.json({
        success: false,
        error: 'Missing required payment information'
      }, { status: 400 });
    }

    // Get Authorize.Net credentials from environment
    const apiLoginId = process.env.AUTHORIZENET_API_LOGIN_ID;
    const transactionKey = process.env.AUTHORIZENET_TRANSACTION_KEY;
    const environment = process.env.AUTHORIZENET_ENVIRONMENT || 'sandbox';

    console.log('Authorize.Net credentials check:', {
      apiLoginId: apiLoginId ? `${apiLoginId.substring(0, 4)}***` : 'MISSING',
      transactionKey: transactionKey ? `${transactionKey.substring(0, 4)}***` : 'MISSING',
      environment: environment
    });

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

    // Generate unique transaction ID (keep it short for Authorize.Net)
    const timestamp = Date.now().toString().slice(-8); // Last 8 digits
    const transactionId = `R${reportId}T${timestamp}`;

    // Determine base URL for development vs production
    // Note: Authorize.Net requires HTTPS for iframe communicator, so we'll use production URLs for now
    const baseUrl = 'https://vinclearance.com';

    // Create the hosted payment request
    const hostedPaymentRequest = {
      getHostedPaymentPageRequest: {
        merchantAuthentication: {
          name: apiLoginId,
          transactionKey: transactionKey
        },
        transactionRequest: {
          transactionType: 'authCaptureTransaction',
          amount: amount.toFixed(2),
          order: {
            invoiceNumber: transactionId,
            description: `Vehicle History Report - VIN Report ID: ${reportId} - Instant Digital Delivery`
          },
          billTo: {
            firstName: firstName,
            lastName: lastName,
            email: email
          },
          transactionSettings: {
            setting: [
              {
                settingName: 'allowPartialAuth',
                settingValue: 'false'
              },
              {
                settingName: 'duplicateWindow',
                settingValue: '120'
              },
              {
                settingName: 'emailCustomer',
                settingValue: 'false'
              },
              {
                settingName: 'testRequest',
                settingValue: environment === 'sandbox' ? 'true' : 'false'
              }
            ]
          }
        },
        hostedPaymentSettings: {
          setting: [
            {
              settingName: 'hostedPaymentReturnOptions',
              settingValue: `{"showReceipt": true, "url": "${baseUrl}/payment/success?reportId=${reportId}&transactionId=${transactionId}", "urlText": "View Your VIN Report", "cancelUrl": "${baseUrl}/payment/cancelled", "cancelUrlText": "Return to VIN Clearance"}`
            },
            {
              settingName: 'hostedPaymentButtonOptions',
              settingValue: `{"text": "Pay $${amount.toFixed(2)} - Get Instant VIN Report"}`
            },
            {
              settingName: 'hostedPaymentPaymentOptions',
              settingValue: `{"cardCodeRequired": true, "showCreditCard": true, "showBankAccount": false}`
            },
            {
              settingName: 'hostedPaymentBillingAddressOptions',
              settingValue: `{"show": true, "required": true}`
            },
            {
              settingName: 'hostedPaymentShippingAddressOptions',
              settingValue: `{"show": false, "required": false}`
            },
            {
              settingName: 'hostedPaymentStyleOptions',
              settingValue: `{"bgColor": "#0066ff"}`
            },
            {
              settingName: 'hostedPaymentIFrameCommunicatorUrl',
              settingValue: `{"url": "${baseUrl}/iframe-communicator.html"}`
            },
            {
              settingName: 'hostedPaymentSecurityOptions',
              settingValue: `{"captcha": false}`
            },
            {
              settingName: 'hostedPaymentOrderOptions',
              settingValue: `{"show": true, "merchantName": "VIN Clearance - Instant Vehicle History Reports"}`
            },
            {
              settingName: 'hostedPaymentCustomerOptions',
              settingValue: `{"showEmail": true, "requiredEmail": true, "addPaymentProfile": false}`
            },

          ]
        }
      }
    };

    console.log('Creating Authorize.Net hosted payment session:', {
      transactionId,
      amount,
      email,
      environment,
      apiEndpoint
    });

    console.log('Request payload:', JSON.stringify(hostedPaymentRequest, null, 2));

    // Log the hosted payment settings specifically
    console.log('Hosted Payment Settings:', JSON.stringify(hostedPaymentRequest.getHostedPaymentPageRequest.hostedPaymentSettings, null, 2));

    // Make request to Authorize.Net API with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(hostedPaymentRequest),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const result = await response.json();

      console.log('Authorize.Net API response:', {
        status: response.status,
        statusText: response.statusText,
        result: JSON.stringify(result, null, 2)
      });

      if (result.messages?.resultCode === 'Ok' && result.token) {
        // Success - return the hosted payment token
        const hostedPaymentUrl = environment === 'production'
          ? `https://accept.authorize.net/payment/payment`
          : `https://test.authorize.net/payment/payment`;

        // Store payment session in database (you would implement this)
        // await storePaymentSession({
        //   transactionId,
        //   reportId,
        //   userId,
        //   amount,
        //   currency,
        //   token: result.token,
        //   status: 'pending'
        // });

        return NextResponse.json({
          success: true,
          data: {
            token: result.token,
            hostedPaymentUrl: hostedPaymentUrl,
            transactionId: transactionId,
            amount: amount,
            currency: currency
          }
        });

      } else {
        // Handle API errors
        const errorMessage = result.messages?.message?.[0]?.text || 'Failed to create hosted payment session';
        console.error('Authorize.Net hosted payment error:', result);

        return NextResponse.json({
          success: false,
          error: errorMessage
        }, { status: 400 });
      }

    } catch (fetchError) {
      clearTimeout(timeoutId);
      console.error('Authorize.Net API request failed:', fetchError);

      if (fetchError.name === 'AbortError') {
        return NextResponse.json({
          success: false,
          error: 'Request timeout - please try again'
        }, { status: 408 });
      }

      return NextResponse.json({
        success: false,
        error: 'Failed to connect to payment processor'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Hosted payment creation error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}
