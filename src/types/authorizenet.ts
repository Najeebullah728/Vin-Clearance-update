/**
 * Authorize.Net TypeScript Type Definitions
 */

/**
 * Authorize.Net Configuration
 */
export interface AuthorizeNetConfig {
  apiLoginId: string;
  transactionKey: string;
  environment: 'sandbox' | 'production';
  webhookSecret?: string;
}

/**
 * Credit Card Information
 */
export interface CreditCardInfo {
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  cardCode: string;
}

/**
 * Billing Address Information
 */
export interface BillingAddress {
  firstName: string;
  lastName: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phoneNumber?: string;
}

/**
 * Customer Information
 */
export interface CustomerInfo {
  id?: string;
  email: string;
  type?: 'individual' | 'business';
}

/**
 * Order Information
 */
export interface OrderInfo {
  invoiceNumber?: string;
  description?: string;
  purchaseOrderNumber?: string;
}

/**
 * Transaction Request
 */
export interface TransactionRequest {
  transactionType: 'authCaptureTransaction' | 'authOnlyTransaction' | 'captureOnlyTransaction';
  amount: number;
  payment: {
    creditCard: CreditCardInfo;
  };
  order?: OrderInfo;
  billTo?: BillingAddress;
  customer?: CustomerInfo;
  settings?: TransactionSetting[];
}

/**
 * Transaction Setting
 */
export interface TransactionSetting {
  settingName: string;
  settingValue: string;
}

/**
 * Transaction Response
 */
export interface TransactionResponse {
  responseCode: string;
  authCode?: string;
  avsResultCode?: string;
  cvvResultCode?: string;
  cavvResultCode?: string;
  transId?: string;
  refTransID?: string;
  transHash?: string;
  testRequest?: string;
  accountNumber?: string;
  accountType?: string;
  messages?: ResponseMessage[];
  errors?: ResponseError[];
  userFields?: UserField[];
  shipTo?: BillingAddress;
}

/**
 * Response Message
 */
export interface ResponseMessage {
  code: string;
  description: string;
}

/**
 * Response Error
 */
export interface ResponseError {
  errorCode: string;
  errorText: string;
}

/**
 * User Field
 */
export interface UserField {
  name: string;
  value: string;
}

/**
 * API Response
 */
export interface ApiResponse {
  messages: {
    resultCode: 'Ok' | 'Error';
    message: ResponseMessage[];
  };
  transactionResponse?: TransactionResponse;
}

/**
 * Payment Form Data
 */
export interface PaymentFormData {
  // Customer Information
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  
  // Billing Address
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  
  // Credit Card Information
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  cardCode: string;
  
  // Transaction Information
  amount: number;
  currency: string;
  reportId: number;
  userId: number;
}

/**
 * Payment Processing Result
 */
export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  authCode?: string;
  responseCode?: string;
  messageCode?: string;
  description?: string;
  error?: string;
  details?: {
    avsResult?: string;
    cvvResult?: string;
    cavvResult?: string;
  };
}

/**
 * Webhook Event Types
 */
export type WebhookEventType = 
  | 'net.authorize.payment.authcapture.created'
  | 'net.authorize.payment.capture.created'
  | 'net.authorize.payment.fraud.approved'
  | 'net.authorize.payment.fraud.declined'
  | 'net.authorize.payment.void.created'
  | 'net.authorize.payment.refund.created'
  | 'net.authorize.customer.created'
  | 'net.authorize.customer.updated'
  | 'net.authorize.customer.deleted';

/**
 * Webhook Payload
 */
export interface WebhookPayload {
  notificationId: string;
  eventType: WebhookEventType;
  eventDate: string;
  webhookId: string;
  payload: {
    id: string;
    status?: string;
    authAmount?: number;
    settleAmount?: number;
    order?: {
      invoiceNumber?: string;
      description?: string;
    };
    billTo?: BillingAddress;
    payment?: {
      creditCard?: {
        cardNumber: string;
        expirationDate: string;
        cardType: string;
      };
    };
    customer?: CustomerInfo;
    [key: string]: any;
  };
}

/**
 * Card Type Detection
 */
export type CardType = 'visa' | 'mastercard' | 'amex' | 'discover' | 'diners' | 'jcb' | 'unknown';

/**
 * Card Validation Result
 */
export interface CardValidationResult {
  isValid: boolean;
  cardType: CardType;
  errors: string[];
}

/**
 * Payment Method Selection
 */
export type PaymentMethod = 'stripe' | 'authorizenet';

/**
 * Payment Option
 */
export interface PaymentOption {
  id: PaymentMethod;
  name: string;
  description: string;
  icon?: string;
  enabled: boolean;
  testMode?: boolean;
}

/**
 * Dual Payment Form State
 */
export interface DualPaymentFormState {
  selectedMethod: PaymentMethod;
  stripeData?: any;
  authorizeNetData?: PaymentFormData;
  isProcessing: boolean;
  errors: Record<string, string>;
}
