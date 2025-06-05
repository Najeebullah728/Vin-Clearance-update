/**
 * Authorize.Net Client Configuration
 * Handles initialization and configuration of Authorize.Net SDK
 */

import ApiContracts from 'authorizenet/lib/apicontracts';
import ApiControllers from 'authorizenet/lib/apicontrollers';

// Server-side Authorize.Net instance
let authorizeNetInstance: any = null;

/**
 * Get Authorize.Net configuration
 */
export function getAuthorizeNetConfig() {
  const apiLoginId = process.env.AUTHORIZENET_API_LOGIN_ID;
  const transactionKey = process.env.AUTHORIZENET_TRANSACTION_KEY;
  const environment = process.env.AUTHORIZENET_ENVIRONMENT || 'sandbox';

  if (!apiLoginId || !transactionKey) {
    throw new Error('Authorize.Net credentials are not configured');
  }

  return {
    apiLoginId,
    transactionKey,
    environment,
    isSandbox: environment === 'sandbox'
  };
}

/**
 * Get server-side Authorize.Net merchant authentication
 */
export function getMerchantAuthentication() {
  const config = getAuthorizeNetConfig();
  
  const merchantAuthenticationType = new ApiContracts.MerchantAuthenticationType();
  merchantAuthenticationType.setName(config.apiLoginId);
  merchantAuthenticationType.setTransactionKey(config.transactionKey);

  return merchantAuthenticationType;
}

/**
 * Authorize.Net configuration constants
 */
export const AUTHORIZENET_CONFIG = {
  currency: 'USD',
  country: 'US',
  // Transaction settings
  transaction: {
    timeout: 30000, // 30 seconds
    duplicateWindow: 120, // 2 minutes
  },
  // Webhook settings
  webhook: {
    signatureKey: process.env.AUTHORIZENET_WEBHOOK_SECRET || '',
  },
} as const;

/**
 * Get Authorize.Net API Controllers
 */
export function getApiControllers() {
  return ApiControllers;
}

/**
 * Get Authorize.Net API Contracts
 */
export function getApiContracts() {
  return ApiContracts;
}

/**
 * Set Authorize.Net environment endpoint
 */
export function setEnvironmentEndpoint() {
  const config = getAuthorizeNetConfig();
  
  if (config.isSandbox) {
    // Sandbox environment
    process.env.AUTHORIZENET_ENDPOINT = 'https://apitest.authorize.net/xml/v1/request.api';
  } else {
    // Production environment
    process.env.AUTHORIZENET_ENDPOINT = 'https://api.authorize.net/xml/v1/request.api';
  }
}

/**
 * Initialize Authorize.Net environment
 */
export function initializeAuthorizeNet() {
  if (!authorizeNetInstance) {
    setEnvironmentEndpoint();
    authorizeNetInstance = {
      ApiContracts,
      ApiControllers,
      config: getAuthorizeNetConfig(),
      merchantAuth: getMerchantAuthentication()
    };
  }
  
  return authorizeNetInstance;
}

/**
 * Validate Authorize.Net configuration
 */
export function validateAuthorizeNetConfig(): boolean {
  try {
    const config = getAuthorizeNetConfig();
    return !!(config.apiLoginId && config.transactionKey);
  } catch (error) {
    return false;
  }
}
