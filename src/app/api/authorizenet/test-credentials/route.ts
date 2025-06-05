import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizeNetConfig } from '@/lib/authorizenet/client';
import { secureLog, secureError } from '@/lib/utils/secureLogging';

/**
 * GET /api/authorizenet/test-credentials
 * Test Authorize.Net credentials and configuration
 */
export async function GET(request: NextRequest) {
  try {
    secureLog('Testing Authorize.Net credentials...');

    // Get configuration
    const config = getAuthorizeNetConfig();

    // Basic validation
    const validationResults = {
      hasApiLoginId: !!config.apiLoginId,
      hasTransactionKey: !!config.transactionKey,
      apiLoginIdLength: config.apiLoginId?.length || 0,
      transactionKeyLength: config.transactionKey?.length || 0,
      environment: config.environment,
      isSandbox: config.isSandbox,
      endpoint: config.isSandbox 
        ? 'https://apitest.authorize.net/xml/v1/request.api'
        : 'https://api.authorize.net/xml/v1/request.api'
    };

    // Check credential format
    const credentialIssues = [];
    
    if (!config.apiLoginId) {
      credentialIssues.push('API Login ID is missing');
    } else if (config.apiLoginId.length < 3) {
      credentialIssues.push('API Login ID appears to be too short');
    }

    if (!config.transactionKey) {
      credentialIssues.push('Transaction Key is missing');
    } else if (config.transactionKey.length < 10) {
      credentialIssues.push('Transaction Key appears to be too short');
    }

    // Environment validation
    if (config.environment !== 'sandbox' && config.environment !== 'production') {
      credentialIssues.push('Environment must be either "sandbox" or "production"');
    }

    const isValid = credentialIssues.length === 0;

    secureLog('Credential validation results:', {
      isValid,
      environment: config.environment,
      issueCount: credentialIssues.length,
      apiLoginIdMasked: config.apiLoginId ? `${config.apiLoginId.substring(0, 3)}***` : 'missing',
      transactionKeyMasked: config.transactionKey ? `${config.transactionKey.substring(0, 3)}***` : 'missing'
    });

    return NextResponse.json({
      success: true,
      data: {
        isValid,
        environment: config.environment,
        isSandbox: config.isSandbox,
        endpoint: validationResults.endpoint,
        credentialIssues,
        validation: {
          hasApiLoginId: validationResults.hasApiLoginId,
          hasTransactionKey: validationResults.hasTransactionKey,
          apiLoginIdLength: validationResults.apiLoginIdLength,
          transactionKeyLength: validationResults.transactionKeyLength
        }
      }
    });

  } catch (error) {
    secureError('Error testing Authorize.Net credentials:', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    return NextResponse.json({
      success: false,
      error: 'Failed to test credentials',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
