'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

/**
 * Test page to verify CSS accessibility and CORS headers
 */
const TestCSSAccess = () => {
  const [cssStatus, setCssStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [corsHeaders, setCorsHeaders] = useState<Record<string, string>>({});
  const [cssContent, setCssContent] = useState<string>('');

  useEffect(() => {
    const testCSSAccess = async () => {
      try {
        const response = await fetch('/styles/authorizenet-custom.css', {
          method: 'GET',
          mode: 'cors'
        });

        if (response.ok) {
          const content = await response.text();
          setCssContent(content.substring(0, 500) + '...');
          setCssStatus('success');

          // Extract headers
          const headers: Record<string, string> = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          setCorsHeaders(headers);
        } else {
          setCssStatus('error');
        }
      } catch (error) {
        console.error('CSS access test failed:', error);
        setCssStatus('error');
      }
    };

    testCSSAccess();
  }, []);

  const testExternalAccess = () => {
    // Open CSS file in new tab to test external access
    window.open('https://vinclearance.com/styles/authorizenet-custom.css', '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            CSS Access Test
          </h1>
          <p className="text-gray-600 mb-4">
            Testing CSS file accessibility and CORS headers for Authorize.Net integration
          </p>
          <Link 
            href="/payment/authorizenet-hosted" 
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors mr-4"
          >
            ← Back to Payment Page
          </Link>
          <button
            onClick={testExternalAccess}
            className="inline-block bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Test External Access
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* CSS Access Status */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">CSS Access Status</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="font-medium">Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  cssStatus === 'loading' ? 'bg-yellow-100 text-yellow-800' :
                  cssStatus === 'success' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {cssStatus === 'loading' ? 'Testing...' :
                   cssStatus === 'success' ? 'Accessible ✓' :
                   'Failed ✗'}
                </span>
              </div>
              
              <div>
                <span className="font-medium">CSS URL:</span>
                <div className="mt-1 p-2 bg-gray-100 rounded text-sm font-mono break-all">
                  https://vinclearance.com/styles/authorizenet-custom.css
                </div>
              </div>

              {cssContent && (
                <div>
                  <span className="font-medium">CSS Preview:</span>
                  <div className="mt-1 p-2 bg-gray-100 rounded text-xs font-mono max-h-32 overflow-y-auto">
                    {cssContent}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* CORS Headers */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">CORS Headers</h2>
            <div className="space-y-2">
              {Object.keys(corsHeaders).length > 0 ? (
                Object.entries(corsHeaders).map(([key, value]) => (
                  <div key={key} className="flex flex-col space-y-1">
                    <span className="font-medium text-sm text-gray-600">{key}:</span>
                    <span className="text-sm font-mono bg-gray-100 p-1 rounded break-all">
                      {value}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">Loading headers...</p>
              )}
            </div>
          </div>
        </div>

        {/* Configuration Details */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Authorize.Net Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-2">API Settings</h3>
              <div className="space-y-2 text-sm">
                <div><strong>Setting Name:</strong> hostedPaymentStyleOptions</div>
                <div><strong>Background Color:</strong> #e6f0ff</div>
                <div><strong>CSS URL:</strong> https://vinclearance.com/styles/authorizenet-custom.css</div>
              </div>
            </div>
            <div>
              <h3 className="font-medium mb-2">Required Headers</h3>
              <div className="space-y-2 text-sm">
                <div><strong>Access-Control-Allow-Origin:</strong> *</div>
                <div><strong>Content-Type:</strong> text/css</div>
                <div><strong>Cache-Control:</strong> public, max-age=3600</div>
              </div>
            </div>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-yellow-800">Troubleshooting</h2>
          <div className="space-y-3 text-sm text-yellow-700">
            <p><strong>If CSS is not loading on Authorize.Net:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Verify the CSS URL is accessible from external sources</li>
              <li>Check that CORS headers are properly configured</li>
              <li>Ensure the CSS file contains the debug indicator</li>
              <li>Test with browser developer tools to see network requests</li>
              <li>Verify Authorize.Net API response includes the CSS URL setting</li>
            </ul>
          </div>
        </div>

        {/* Debug Information */}
        <div className="mt-8 bg-blue-50 border border-blue-200 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-blue-800">Debug Information</h2>
          <div className="space-y-3 text-sm text-blue-700">
            <p><strong>Look for these indicators on the Authorize.Net page:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Green indicator in bottom-right corner: "VIN Clearance CSS Loaded ✓"</li>
              <li>Light blue background on input fields</li>
              <li>Yellow buttons with blue borders</li>
              <li>Blue gradient background</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestCSSAccess;
