/**
 * Authorize.Net Service for handling payment gateway operations
 */

import {
  initializeAuthorizeNet,
  getMerchantAuthentication,
  getApiContracts,
  getApiControllers,
  getAuthorizeNetConfig
} from '@/lib/authorizenet/client';
import { secureLog, secureError, createSafePaymentLog, createSafeTransactionLog } from '@/lib/utils/secureLogging';
import { isTestCard, isProductionEnvironment, logTestCardDetection, maskCardNumber } from '@/lib/utils/testCardDetection';

// Initialize Authorize.Net
const { ApiContracts, ApiControllers } = initializeAuthorizeNet();

/**
 * Authorize.Net Error Code Mapping
 * Maps response codes and reason codes to user-friendly messages
 */
const AUTHORIZENET_ERROR_MAPPING = {
  // Response Codes
  responseCode: {
    '1': { success: true, message: 'Approved' },
    '2': {
      success: false,
      message: 'Your card was declined. Please check your card details or try a different payment method.',
      errorType: 'card_declined' as const,
      retryable: true
    },
    '3': {
      success: false,
      message: 'There was an error processing your payment. Please try again or contact your bank.',
      errorType: 'processing_error' as const,
      retryable: true
    },
    '4': {
      success: false,
      message: 'Your transaction is being held for review. Please contact customer support.',
      errorType: 'processing_error' as const,
      retryable: false
    }
  },

  // Reason Codes (more specific error details)
  reasonCode: {
    '2': {
      message: 'Your card was declined. Please check your card details or try a different payment method.',
      errorType: 'card_declined' as const,
      retryable: true
    },
    '3': {
      message: 'Your card number is invalid. Please check and try again.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '4': {
      message: 'Your card number is invalid. Please check and try again.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '5': {
      message: 'Your card has expired. Please use a different payment method.',
      errorType: 'expired_card' as const,
      retryable: true
    },
    '6': {
      message: 'Your card number is invalid. Please check and try again.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '7': {
      message: 'Your card number is invalid. Please check and try again.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '8': {
      message: 'Your card has expired. Please use a different payment method.',
      errorType: 'expired_card' as const,
      retryable: true
    },
    '11': {
      message: 'This transaction is a duplicate. Please wait a moment before trying again.',
      errorType: 'processing_error' as const,
      retryable: true
    },
    '13': {
      message: 'Your merchant account is not authorized for this card type.',
      errorType: 'processing_error' as const,
      retryable: false
    },
    '17': {
      message: 'This card type is not accepted. Please try a different payment method.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '27': {
      message: 'The billing address you entered does not match your card. Please check and try again.',
      errorType: 'invalid_address' as const,
      retryable: true
    },
    '28': {
      message: 'This card type is not accepted. Please try a different payment method.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '37': {
      message: 'Your card number is invalid. Please check and try again.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '44': {
      message: 'The security code (CVV) you entered is invalid. Please check and try again.',
      errorType: 'invalid_cvv' as const,
      retryable: true
    },
    '45': {
      message: 'The security code (CVV) you entered is invalid. Please check and try again.',
      errorType: 'invalid_cvv' as const,
      retryable: true
    },
    '51': {
      message: 'Your card has insufficient funds. Please try a different payment method.',
      errorType: 'insufficient_funds' as const,
      retryable: true
    },
    '54': {
      message: 'Your card has expired. Please use a different payment method.',
      errorType: 'expired_card' as const,
      retryable: true
    },
    '65': {
      message: 'Your card has exceeded its daily transaction limit. Please try again tomorrow or use a different payment method.',
      errorType: 'card_declined' as const,
      retryable: true
    },
    '78': {
      message: 'Your card number is invalid. Please check and try again.',
      errorType: 'invalid_card' as const,
      retryable: true
    },
    '116': {
      message: 'Your card has insufficient funds. Please try a different payment method.',
      errorType: 'insufficient_funds' as const,
      retryable: true
    },
    '117': {
      message: 'The security code (CVV) you entered is invalid. Please check and try again.',
      errorType: 'invalid_cvv' as const,
      retryable: true
    },
    '118': {
      message: 'This card type is not accepted. Please try a different payment method.',
      errorType: 'invalid_card' as const,
      retryable: true
    }
  },

  // API Error Codes
  apiErrorCode: {
    'E00007': {
      message: 'Payment processing is temporarily unavailable. Please try again in a few minutes.',
      errorType: 'authentication_error' as const,
      retryable: true
    },
    'E00027': {
      message: 'The transaction was unsuccessful. Please check your payment details and try again.',
      errorType: 'processing_error' as const,
      retryable: true
    }
  }
} as const;

/**
 * Parse Authorize.Net error response and return user-friendly error information
 */
function parseAuthorizeNetError(
  responseCode?: string,
  reasonCode?: string,
  messageCode?: string,
  messageText?: string
): {
  userFriendlyError: string;
  errorType: AuthorizeNetPaymentResponse['errorType'];
  retryable: boolean;
} {
  // Check reason code first (most specific)
  if (reasonCode && AUTHORIZENET_ERROR_MAPPING.reasonCode[reasonCode as keyof typeof AUTHORIZENET_ERROR_MAPPING.reasonCode]) {
    const errorInfo = AUTHORIZENET_ERROR_MAPPING.reasonCode[reasonCode as keyof typeof AUTHORIZENET_ERROR_MAPPING.reasonCode];
    return {
      userFriendlyError: errorInfo.message,
      errorType: errorInfo.errorType,
      retryable: errorInfo.retryable
    };
  }

  // Check response code
  if (responseCode && AUTHORIZENET_ERROR_MAPPING.responseCode[responseCode as keyof typeof AUTHORIZENET_ERROR_MAPPING.responseCode]) {
    const errorInfo = AUTHORIZENET_ERROR_MAPPING.responseCode[responseCode as keyof typeof AUTHORIZENET_ERROR_MAPPING.responseCode];
    if (!errorInfo.success) {
      return {
        userFriendlyError: errorInfo.message,
        errorType: errorInfo.errorType,
        retryable: errorInfo.retryable
      };
    }
  }

  // Check API error code
  if (messageCode && AUTHORIZENET_ERROR_MAPPING.apiErrorCode[messageCode as keyof typeof AUTHORIZENET_ERROR_MAPPING.apiErrorCode]) {
    const errorInfo = AUTHORIZENET_ERROR_MAPPING.apiErrorCode[messageCode as keyof typeof AUTHORIZENET_ERROR_MAPPING.apiErrorCode];
    return {
      userFriendlyError: errorInfo.message,
      errorType: errorInfo.errorType,
      retryable: errorInfo.retryable
    };
  }

  // Default error message
  return {
    userFriendlyError: messageText || 'An unexpected error occurred while processing your payment. Please try again.',
    errorType: 'unknown_error',
    retryable: true
  };
}

/**
 * Authorize.Net Payment Request Interface
 */
export interface AuthorizeNetPaymentRequest {
  amount: number;
  currency: string;
  cardNumber: string;
  expirationDate: string; // MMYY format
  cardCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  reportId: string;
  userId: string;
  description?: string;
  invoiceNumber?: string;
}

/**
 * Authorize.Net Payment Response Interface
 */
export interface AuthorizeNetPaymentResponse {
  success: boolean;
  transactionId?: string;
  authCode?: string;
  responseCode?: string;
  messageCode?: string;
  description?: string;
  error?: string;
  userFriendlyError?: string;
  errorType?: 'card_declined' | 'invalid_card' | 'expired_card' | 'insufficient_funds' | 'invalid_cvv' | 'invalid_address' | 'processing_error' | 'authentication_error' | 'network_error' | 'unknown_error';
  retryable?: boolean;
  rawResponse?: any;
}

/**
 * Create a payment transaction with Authorize.Net
 */
export async function processAuthorizeNetPayment(
  paymentData: AuthorizeNetPaymentRequest
): Promise<AuthorizeNetPaymentResponse> {
  try {
    // SECURITY: Use secure logging that masks sensitive payment data
    secureLog('Processing Authorize.Net payment:', createSafePaymentLog(paymentData));

    // Get fresh merchant authentication (don't cache credentials)
    const config = getAuthorizeNetConfig();

    // Validate credentials format
    if (!config.apiLoginId || config.apiLoginId.length < 3) {
      throw new Error('Invalid API Login ID format');
    }
    if (!config.transactionKey || config.transactionKey.length < 10) {
      throw new Error('Invalid Transaction Key format');
    }

    const merchantAuthenticationType = new ApiContracts.MerchantAuthenticationType();
    merchantAuthenticationType.setName(config.apiLoginId);
    merchantAuthenticationType.setTransactionKey(config.transactionKey);

    // Set the correct environment endpoint
    if (config.isSandbox) {
      process.env.AUTHORIZENET_ENDPOINT = 'https://apitest.authorize.net/xml/v1/request.api';
    } else {
      process.env.AUTHORIZENET_ENDPOINT = 'https://api.authorize.net/xml/v1/request.api';
    }

    secureLog('Using Authorize.Net credentials:', {
      apiLoginId: config.apiLoginId,
      environment: config.environment,
      isSandbox: config.isSandbox,
      endpoint: process.env.AUTHORIZENET_ENDPOINT,
      credentialsValid: !!(config.apiLoginId && config.transactionKey)
    });

    // Create credit card object
    const creditCard = new ApiContracts.CreditCardType();
    creditCard.setCardNumber(paymentData.cardNumber);
    creditCard.setExpirationDate(paymentData.expirationDate);
    creditCard.setCardCode(paymentData.cardCode);

    // Create payment type
    const paymentType = new ApiContracts.PaymentType();
    paymentType.setCreditCard(creditCard);

    // Create order information
    const orderDetails = new ApiContracts.OrderType();
    orderDetails.setInvoiceNumber(paymentData.invoiceNumber || `VIN-${paymentData.reportId}-${Date.now()}`);
    orderDetails.setDescription(paymentData.description || 'Vehicle History Report');

    // Create customer information
    const customerData = new ApiContracts.CustomerDataType();
    customerData.setType(ApiContracts.CustomerTypeEnum.INDIVIDUAL);
    customerData.setId(paymentData.userId);
    customerData.setEmail(paymentData.email);

    // Create billing address
    const customerAddress = new ApiContracts.CustomerAddressType();
    customerAddress.setFirstName(paymentData.firstName);
    customerAddress.setLastName(paymentData.lastName);
    customerAddress.setCompany('');
    customerAddress.setAddress(paymentData.address || '');
    customerAddress.setCity(paymentData.city || '');
    customerAddress.setState(paymentData.state || '');
    customerAddress.setZip(paymentData.zip || '');
    customerAddress.setCountry(paymentData.country || 'US');
    customerAddress.setPhoneNumber(paymentData.phone || '');

    // Create transaction settings
    const setting1 = new ApiContracts.SettingType();
    setting1.setSettingName('allowPartialAuth');
    setting1.setSettingValue('false');

    const setting2 = new ApiContracts.SettingType();
    setting2.setSettingName('duplicateWindow');
    setting2.setSettingValue('120');

    const settingList = [];
    settingList.push(setting1);
    settingList.push(setting2);

    const transactionSettings = new ApiContracts.ArrayOfSetting();
    transactionSettings.setSetting(settingList);

    // Create transaction request
    const transactionRequestType = new ApiContracts.TransactionRequestType();
    transactionRequestType.setTransactionType(ApiContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
    transactionRequestType.setPayment(paymentType);
    transactionRequestType.setAmount(paymentData.amount);
    transactionRequestType.setOrder(orderDetails);
    transactionRequestType.setBillTo(customerAddress);
    transactionRequestType.setCustomer(customerData);
    transactionRequestType.setTransactionSettings(transactionSettings);

    // Create the API request
    const createRequest = new ApiContracts.CreateTransactionRequest();
    createRequest.setMerchantAuthentication(merchantAuthenticationType);
    createRequest.setTransactionRequest(transactionRequestType);

    secureLog('Sending transaction request to Authorize.Net...');

    // Execute the transaction with timeout
    const ctrl = new ApiControllers.CreateTransactionController(createRequest.getJSON());

    return new Promise((resolve) => {
      // Set a timeout to prevent hanging
      const timeoutId = setTimeout(() => {
        secureError('Authorize.Net API request timeout:', {
          endpoint: process.env.AUTHORIZENET_ENDPOINT,
          environment: config.environment,
          timeout: '30 seconds'
        });

        resolve({
          success: false,
          error: 'Request timeout',
          userFriendlyError: 'Payment processing is taking too long. Please try again.',
          errorType: 'timeout_error',
          retryable: true
        });
      }, 30000); // 30 second timeout

      ctrl.execute(() => {
        clearTimeout(timeoutId); // Clear timeout on successful response
        const apiResponse = ctrl.getResponse();

        // Check if we received an HTML error response instead of JSON
        if (typeof apiResponse === 'string' && apiResponse.includes('<html>')) {
          secureError('Received HTML error response from Authorize.Net:', {
            responsePreview: apiResponse.substring(0, 200),
            endpoint: process.env.AUTHORIZENET_ENDPOINT,
            environment: config.environment,
            apiLoginId: config.apiLoginId
          });

          resolve({
            success: false,
            error: 'Authentication failed - Invalid API credentials or endpoint',
            userFriendlyError: 'Payment processing is temporarily unavailable. Please verify your payment gateway configuration.',
            errorType: 'authentication_error',
            retryable: false,
            rawResponse: apiResponse
          });
          return;
        }

        const response = new ApiContracts.CreateTransactionResponse(apiResponse);

        secureLog('Authorize.Net response received:', {
          resultCode: response.getMessages()?.getResultCode(),
          messageCode: response.getMessages()?.getMessage()?.[0]?.getCode(),
          messageText: response.getMessages()?.getMessage()?.[0]?.getText(),
        });

        if (response.getMessages()?.getResultCode() === ApiContracts.MessageTypeEnum.OK) {
          const transactionResponse = response.getTransactionResponse();
          
          if (transactionResponse) {
            if (transactionResponse.getMessages() && 
                transactionResponse.getResponseCode() === '1') {
              // Transaction successful
              secureLog('Transaction successful:', createSafeTransactionLog({
                success: true,
                transactionId: transactionResponse.getTransId(),
                authCode: transactionResponse.getAuthCode(),
                responseCode: transactionResponse.getResponseCode(),
                amount: paymentData.amount,
                currency: paymentData.currency,
              }));

              resolve({
                success: true,
                transactionId: transactionResponse.getTransId(),
                authCode: transactionResponse.getAuthCode(),
                responseCode: transactionResponse.getResponseCode(),
                messageCode: transactionResponse.getMessages()?.getMessage()?.[0]?.getCode(),
                description: transactionResponse.getMessages()?.getMessage()?.[0]?.getDescription(),
                rawResponse: apiResponse
              });
            } else {
              // Transaction failed - parse error details
              const responseCode = transactionResponse.getResponseCode();
              const reasonCode = transactionResponse.getErrors()?.getError()?.[0]?.getErrorCode();
              const errorText = transactionResponse.getErrors()?.getError()?.[0]?.getErrorText();
              const messageText = transactionResponse.getMessages()?.getMessage()?.[0]?.getDescription();

              secureError('Transaction failed:', {
                responseCode,
                reasonCode,
                errorText,
                messageText,
                amount: paymentData.amount,
                currency: paymentData.currency,
                reportId: paymentData.reportId,
              });

              // Parse error for user-friendly message
              const errorInfo = parseAuthorizeNetError(responseCode, reasonCode, undefined, errorText || messageText);

              resolve({
                success: false,
                error: errorText || messageText || 'Transaction failed',
                userFriendlyError: errorInfo.userFriendlyError,
                errorType: errorInfo.errorType,
                retryable: errorInfo.retryable,
                responseCode: responseCode,
                rawResponse: apiResponse
              });
            }
          } else {
            const errorInfo = parseAuthorizeNetError(undefined, undefined, undefined, 'No transaction response received');
            resolve({
              success: false,
              error: 'No transaction response received',
              userFriendlyError: errorInfo.userFriendlyError,
              errorType: errorInfo.errorType,
              retryable: errorInfo.retryable,
              rawResponse: apiResponse
            });
          }
        } else {
          // API call failed - parse API error
          const messageCode = response.getMessages()?.getMessage()?.[0]?.getCode();
          const messageText = response.getMessages()?.getMessage()?.[0]?.getText();

          secureError('API call failed:', {
            messageCode,
            messageText,
            amount: paymentData.amount,
            currency: paymentData.currency,
            reportId: paymentData.reportId,
          });

          // Parse API error for user-friendly message
          const errorInfo = parseAuthorizeNetError(undefined, undefined, messageCode, messageText);

          resolve({
            success: false,
            error: messageText || 'API call failed',
            userFriendlyError: errorInfo.userFriendlyError,
            errorType: errorInfo.errorType,
            retryable: errorInfo.retryable,
            messageCode: messageCode,
            rawResponse: apiResponse
          });
        }
      });
    });

  } catch (error) {
    secureError('Authorize.Net payment processing error:', {
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      amount: paymentData.amount,
      currency: paymentData.currency,
      reportId: paymentData.reportId,
    });
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    const errorInfo = parseAuthorizeNetError(undefined, undefined, undefined, errorMessage);

    return {
      success: false,
      error: errorMessage,
      userFriendlyError: errorInfo.userFriendlyError,
      errorType: 'network_error',
      retryable: true
    };
  }
}

/**
 * Validate credit card number and block test cards in production
 */
export function validateCreditCard(cardNumber: string): boolean {
  // Remove spaces and non-digits
  const cleanNumber = cardNumber.replace(/\D/g, '');

  // Check if it's a valid length
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return false;
  }

  // Block test cards in production environment
  if (isProductionEnvironment() && isTestCard(cleanNumber)) {
    logTestCardDetection(cleanNumber, {
      service: 'authorizeNetService',
      environment: process.env.AUTHORIZENET_ENVIRONMENT
    });
    return false;
  }

  // Luhn algorithm validation
  let sum = 0;
  let isEven = false;

  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i), 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Format expiration date to MMYY format
 */
export function formatExpirationDate(month: string, year: string): string {
  const paddedMonth = month.padStart(2, '0');
  const shortYear = year.length === 4 ? year.slice(-2) : year.padStart(2, '0');
  return paddedMonth + shortYear;
}

/**
 * Accept.js Payment Request Interface
 */
export interface AcceptJsPaymentRequest {
  reportId: number;
  amount: number;
  currency: string;

  // Accept.js tokenized data
  opaqueDataDescriptor: string;
  opaqueDataValue: string;

  // Customer information
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;

  // Billing address
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;

  userId: number;
}

/**
 * Process a payment using Accept.js tokenized data
 */
export async function processAcceptJsPayment(
  paymentData: AcceptJsPaymentRequest
): Promise<AuthorizeNetPaymentResponse> {
  try {
    // SECURITY: Use secure logging that masks sensitive payment data
    secureLog('Processing Authorize.Net Accept.js payment:', createSafePaymentLog(paymentData));

    // Get fresh merchant authentication (don't cache credentials)
    const config = getAuthorizeNetConfig();

    // Validate credentials format
    if (!config.apiLoginId || config.apiLoginId.length < 3) {
      throw new Error('Invalid API Login ID format');
    }
    if (!config.transactionKey || config.transactionKey.length < 10) {
      throw new Error('Invalid Transaction Key format');
    }

    const merchantAuthenticationType = new ApiContracts.MerchantAuthenticationType();
    merchantAuthenticationType.setName(config.apiLoginId);
    merchantAuthenticationType.setTransactionKey(config.transactionKey);

    // Set the correct environment endpoint
    if (config.isSandbox) {
      process.env.AUTHORIZENET_ENDPOINT = 'https://apitest.authorize.net/xml/v1/request.api';
    } else {
      process.env.AUTHORIZENET_ENDPOINT = 'https://api.authorize.net/xml/v1/request.api';
    }

    secureLog('Using Authorize.Net credentials for Accept.js:', {
      apiLoginId: config.apiLoginId,
      environment: config.environment,
      isSandbox: config.isSandbox,
      endpoint: process.env.AUTHORIZENET_ENDPOINT,
      credentialsValid: !!(config.apiLoginId && config.transactionKey)
    });

    // Create payment method using Accept.js opaque data
    const opaqueData = new ApiContracts.OpaqueDataType();
    opaqueData.setDataDescriptor(paymentData.opaqueDataDescriptor);
    opaqueData.setDataValue(paymentData.opaqueDataValue);

    const paymentType = new ApiContracts.PaymentType();
    paymentType.setOpaqueData(opaqueData);

    // Set order information
    const orderDetails = new ApiContracts.OrderType();
    orderDetails.setInvoiceNumber(`VIN-${paymentData.reportId}-${Date.now()}`);
    orderDetails.setDescription(`VIN Report for Report ID: ${paymentData.reportId}`);

    // Set billing address
    const billTo = new ApiContracts.CustomerAddressType();
    billTo.setFirstName(paymentData.firstName);
    billTo.setLastName(paymentData.lastName);
    billTo.setAddress(paymentData.address);
    billTo.setCity(paymentData.city);
    billTo.setState(paymentData.state);
    billTo.setZip(paymentData.zip);
    billTo.setCountry(paymentData.country);

    // Set customer information
    const customerData = new ApiContracts.CustomerDataType();
    customerData.setType(ApiContracts.CustomerTypeEnum.INDIVIDUAL);
    customerData.setId(paymentData.userId.toString());
    customerData.setEmail(paymentData.email);

    // Create transaction request
    const transactionRequestType = new ApiContracts.TransactionRequestType();
    transactionRequestType.setTransactionType(ApiContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
    transactionRequestType.setPayment(paymentType);
    transactionRequestType.setAmount(paymentData.amount);
    transactionRequestType.setOrder(orderDetails);
    transactionRequestType.setBillTo(billTo);
    transactionRequestType.setCustomer(customerData);

    // Add transaction settings for better security
    const duplicateWindowSetting = new ApiContracts.SettingType();
    duplicateWindowSetting.setSettingName('duplicateWindow');
    duplicateWindowSetting.setSettingValue('120'); // 2 minutes

    const emailCustomerSetting = new ApiContracts.SettingType();
    emailCustomerSetting.setSettingName('emailCustomer');
    emailCustomerSetting.setSettingValue('false'); // We handle emails separately

    const transactionSettings = new ApiContracts.ArrayOfSetting();
    transactionSettings.setSetting([duplicateWindowSetting, emailCustomerSetting]);
    transactionRequestType.setTransactionSettings(transactionSettings);

    // Create the API request
    const createRequest = new ApiContracts.CreateTransactionRequest();
    createRequest.setMerchantAuthentication(merchantAuthenticationType);
    createRequest.setTransactionRequest(transactionRequestType);

    secureLog('Sending Accept.js transaction to Authorize.Net:', {
      amount: paymentData.amount,
      currency: paymentData.currency,
      reportId: paymentData.reportId,
      hasOpaqueData: !!(paymentData.opaqueDataDescriptor && paymentData.opaqueDataValue),
      endpoint: process.env.AUTHORIZENET_ENDPOINT
    });

    // Execute the transaction with timeout
    const ctrl = new ApiControllers.CreateTransactionController(createRequest.getJSON());

    return new Promise((resolve) => {
      // Set a timeout to prevent hanging
      const timeoutId = setTimeout(() => {
        secureError('Authorize.Net Accept.js API request timeout:', {
          endpoint: process.env.AUTHORIZENET_ENDPOINT,
          environment: config.environment,
          timeout: '30 seconds'
        });

        resolve({
          success: false,
          error: 'Request timeout',
          userFriendlyError: 'Payment processing is taking too long. Please try again.',
          errorType: 'timeout_error',
          retryable: true
        });
      }, 30000); // 30 second timeout

      ctrl.execute(() => {
        clearTimeout(timeoutId); // Clear timeout on successful response
        const apiResponse = ctrl.getResponse();

        // Check if we received an HTML error response instead of JSON
        if (typeof apiResponse === 'string' && apiResponse.includes('<html>')) {
          secureError('Received HTML error response from Authorize.Net Accept.js:', {
            responsePreview: apiResponse.substring(0, 200),
            endpoint: process.env.AUTHORIZENET_ENDPOINT,
            environment: config.environment,
            apiLoginId: config.apiLoginId
          });

          resolve({
            success: false,
            error: 'Authentication failed - Invalid API credentials or endpoint',
            userFriendlyError: 'Payment processing is temporarily unavailable. Please verify your payment gateway configuration.',
            errorType: 'authentication_error',
            retryable: false,
            rawResponse: apiResponse
          });
          return;
        }

        const response = new ApiContracts.CreateTransactionResponse(apiResponse);

        secureLog('Authorize.Net Accept.js API Response:', {
          resultCode: response.getMessages()?.getResultCode(),
          messageCount: response.getMessages()?.getMessage()?.length || 0,
          hasTransactionResponse: !!response.getTransactionResponse(),
          transactionId: response.getTransactionResponse()?.getTransId(),
          responseCode: response.getTransactionResponse()?.getResponseCode(),
          authCode: response.getTransactionResponse()?.getAuthCode()
        });

        if (response.getMessages().getResultCode() === ApiContracts.MessageTypeEnum.OK) {
          const transactionResponse = response.getTransactionResponse();

          if (transactionResponse &&
              (transactionResponse.getResponseCode() === '1' || transactionResponse.getResponseCode() === '4')) {

            // Transaction approved or held for review
            const isApproved = transactionResponse.getResponseCode() === '1';

            secureLog(`Authorize.Net Accept.js transaction ${isApproved ? 'approved' : 'held for review'}:`, createSafeTransactionLog({
              transactionId: transactionResponse.getTransId(),
              authCode: transactionResponse.getAuthCode(),
              responseCode: transactionResponse.getResponseCode(),
              amount: paymentData.amount,
              currency: paymentData.currency,
              success: true,
            }));

            resolve({
              success: true,
              transactionId: transactionResponse.getTransId(),
              authCode: transactionResponse.getAuthCode(),
              responseCode: transactionResponse.getResponseCode(),
              description: isApproved ? 'Transaction approved' : 'Transaction held for review',
              avsResultCode: transactionResponse.getAvsResultCode(),
              cvvResultCode: transactionResponse.getCvvResultCode(),
              cavvResultCode: transactionResponse.getCavvResultCode()
            });
          } else {
            // Transaction declined or error
            const errorMessages = transactionResponse?.getErrors()?.getError() || [];
            const errorText = errorMessages.map((error: any) => error.getErrorText()).join(', ');

            secureError('Authorize.Net Accept.js transaction declined:', {
              responseCode: transactionResponse?.getResponseCode(),
              errorText: errorText,
              transactionId: transactionResponse?.getTransId(),
              amount: paymentData.amount,
              currency: paymentData.currency
            });

            resolve({
              success: false,
              error: errorText || 'Transaction declined',
              userFriendlyError: 'Your payment was declined. Please check your payment information and try again.',
              errorType: 'transaction_declined',
              retryable: true,
              responseCode: transactionResponse?.getResponseCode(),
              transactionId: transactionResponse?.getTransId(),
              details: errorMessages.map((error: any) => ({
                field: 'payment',
                message: error.getErrorText()
              }))
            });
          }
        } else {
          // API level error
          const errorMessages = response.getMessages().getMessage();
          const errorText = errorMessages.map((msg: any) => msg.getText()).join(', ');

          secureError('Authorize.Net Accept.js API error:', {
            resultCode: response.getMessages().getResultCode(),
            errorText: errorText,
            amount: paymentData.amount,
            currency: paymentData.currency
          });

          resolve({
            success: false,
            error: errorText,
            userFriendlyError: 'Payment processing failed. Please try again or contact support.',
            errorType: 'api_error',
            retryable: true,
            details: errorMessages.map((msg: any) => ({
              field: 'api',
              message: msg.getText()
            }))
          });
        }
      });
    });

  } catch (error) {
    secureError('Authorize.Net Accept.js payment processing exception:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      amount: paymentData.amount,
      currency: paymentData.currency,
      reportId: paymentData.reportId
    });

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      userFriendlyError: 'Payment processing failed due to a technical error. Please try again.',
      errorType: 'system_error',
      retryable: true
    };
  }
}

/**
 * Authorize.Net Service Export
 */
export const authorizeNetService = {
  processPayment: processAuthorizeNetPayment,
  processAcceptJsPayment,
  validateCreditCard,
  isTestCard,
  formatExpirationDate,
  config: getAuthorizeNetConfig()
};
