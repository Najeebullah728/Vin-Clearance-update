'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FaArrowRight, FaShieldAlt } from 'react-icons/fa';

const CallToAction = () => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section className="bg-gradient-to-r from-primary-50 to-secondary-50 py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="flex flex-col md:flex-row">
            {/* Left side with icon */}
            <div className="bg-primary-500 text-white p-8 flex items-center justify-center md:w-1/3">
              <div className="text-center">
                <FaShieldAlt className="mx-auto text-6xl mb-4 text-white opacity-90" />
                <h3 className="text-xl font-bold">Trusted by Thousands</h3>
                <p className="mt-2 text-primary-100">Join our satisfied customers today</p>
              </div>
            </div>

            {/* Right side with content */}
            <div className="p-8 md:w-2/3">
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-800">
                Don't Buy Blind - Know Your Vehicle's History
              </h2>
              <p className="text-gray-600 mb-6">
                Protect your investment with a comprehensive vehicle history report from Vin Clearance.
                Uncover hidden problems before they become expensive surprises.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/get-report"
                  className="inline-flex items-center justify-center px-6 py-3 bg-primary-500 text-white font-medium rounded-lg transition-all duration-300 hover:bg-primary-600 hover:shadow-lg hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 active:bg-primary-700"
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  aria-label="Get your vehicle history report now"
                >
                  Get Your Report Now
                  <FaArrowRight className={`ml-2 transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`} aria-hidden="true" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center px-6 py-3 border-2 border-primary-500 text-primary-500 font-medium rounded-lg transition-all duration-300 hover:bg-primary-50 hover:text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 active:bg-primary-100"
                  aria-label="View pricing plans"
                >
                  View Pricing Plans
                </Link>
              </div>

              <div className="mt-6 flex items-center text-sm text-gray-500">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium mr-2">
                  SECURE
                </span>
                256-bit SSL encryption protects your information
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallToAction;
