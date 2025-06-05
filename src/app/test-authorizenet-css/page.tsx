'use client';

import React from 'react';
import Link from 'next/link';

/**
 * Test page to preview how the Authorize.Net custom CSS will look
 * This simulates the structure of the Authorize.Net hosted payment form
 */
const TestAuthorizeNetCSS = () => {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Authorize.Net CSS Preview
          </h1>
          <p className="text-gray-600 mb-4">
            This page simulates how the custom CSS will style the Authorize.Net hosted payment form.
          </p>
          <Link 
            href="/payment/authorizenet-hosted" 
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ← Back to Payment Page
          </Link>
        </div>

        {/* CSS Link for Testing */}
        <link rel="stylesheet" href="/styles/authorizenet-custom.css" />

        {/* Simulated Authorize.Net Form Structure */}
        <div className="max-w-2xl mx-auto">
          <form className="bg-white p-8 rounded-xl shadow-xl border border-gray-200">
            <h1>Order Summary</h1>
            
            <div className="order-summary">
              <h2>Payment Details</h2>
              <table>
                <tbody>
                  <tr>
                    <th>Description</th>
                    <td>VIN Report - Report ID: 12345</td>
                  </tr>
                  <tr>
                    <th>Amount</th>
                    <td>$44.95</td>
                  </tr>
                  <tr>
                    <th>Invoice Number</th>
                    <td>R2342507T32013969</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>Billing Information</h3>
            
            <div className="form-group">
              <label htmlFor="firstName" className="required">First Name</label>
              <input type="text" id="firstName" name="firstName" placeholder="Enter your first name" />
            </div>

            <div className="form-group">
              <label htmlFor="lastName" className="required">Last Name</label>
              <input type="text" id="lastName" name="lastName" placeholder="Enter your last name" />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="required">Email Address</label>
              <input type="email" id="email" name="email" placeholder="Enter your email address" />
            </div>

            <h3>Payment Information</h3>

            <div className="form-group">
              <label htmlFor="cardNumber" className="required">Card Number</label>
              <input type="text" id="cardNumber" name="cardNumber" placeholder="1234 5678 9012 3456" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label htmlFor="expiryMonth" className="required">Expiry Month</label>
                <select id="expiryMonth" name="expiryMonth">
                  <option value="">Month</option>
                  <option value="01">01 - January</option>
                  <option value="02">02 - February</option>
                  <option value="03">03 - March</option>
                  <option value="04">04 - April</option>
                  <option value="05">05 - May</option>
                  <option value="06">06 - June</option>
                  <option value="07">07 - July</option>
                  <option value="08">08 - August</option>
                  <option value="09">09 - September</option>
                  <option value="10">10 - October</option>
                  <option value="11">11 - November</option>
                  <option value="12">12 - December</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="expiryYear" className="required">Expiry Year</label>
                <select id="expiryYear" name="expiryYear">
                  <option value="">Year</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                  <option value="2029">2029</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="cvv" className="required">Security Code (CVV)</label>
              <input type="text" id="cvv" name="cvv" placeholder="123" maxLength={4} />
            </div>

            <h3>Billing Address</h3>

            <div className="form-group">
              <label htmlFor="address">Street Address</label>
              <input type="text" id="address" name="address" placeholder="123 Main Street" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label htmlFor="city">City</label>
                <input type="text" id="city" name="city" placeholder="New York" />
              </div>

              <div className="form-group">
                <label htmlFor="state">State</label>
                <select id="state" name="state">
                  <option value="">Select State</option>
                  <option value="NY">New York</option>
                  <option value="CA">California</option>
                  <option value="TX">Texas</option>
                  <option value="FL">Florida</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="zip">ZIP Code</label>
              <input type="text" id="zip" name="zip" placeholder="12345" />
            </div>

            <div className="security-badge">
              <span>🔒 Secure SSL Encrypted Payment</span>
            </div>

            <button type="submit" className="pay-button">
              Pay $44.95
            </button>

            <button type="button" className="secondary-button">
              Cancel Payment
            </button>

            <div className="text-center mt-4">
              <small className="text-gray-500">
                Powered by Authorize.Net | VIN Clearance
              </small>
            </div>
          </form>
        </div>

        <div className="mt-8 text-center">
          <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold mb-4">CSS Configuration Details</h3>
            <div className="text-left space-y-2 text-sm">
              <p><strong>CSS URL:</strong> https://vinclearance.com/styles/authorizenet-custom.css</p>
              <p><strong>Background Color:</strong> #ffffff</p>
              <p><strong>CORS Headers:</strong> Enabled for cross-origin access</p>
              <p><strong>Cache Control:</strong> 1 hour with stale-while-revalidate</p>
              <p><strong>Responsive:</strong> Mobile-optimized with accessibility features</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAuthorizeNetCSS;
