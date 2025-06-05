import Link from 'next/link';
import { FaCheckCircle, FaQuestionCircle, FaShieldAlt, FaCreditCard } from 'react-icons/fa';
import Pricing from '@/components/Pricing';
import styles from './pricing.module.css';

export const metadata = {
  title: 'Pricing - Vin Clearance Vehicle History Reports',
  description: 'View our transparent pricing plans for comprehensive vehicle history reports. Choose the plan that fits your needs with no hidden fees.',
};

export default function PricingPage() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.pricingHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.pricingHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.pricingTitle}`}>
              Pricing Plans
            </h1>
            <nav className={`flex justify-center text-sm md:text-base mb-8 ${styles.breadcrumb}`}>
              <ol className="flex items-center space-x-2">
                <li>
                  <Link href="/" className="text-primary-500 hover:text-primary-700">
                    Home
                  </Link>
                </li>
                <li>
                  <span className="text-gray-400 mx-2">/</span>
                </li>
                <li className="text-gray-600">Pricing</li>
              </ol>
            </nav>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Choose the perfect plan for your vehicle history needs. All our reports provide comprehensive
              information to help you make informed decisions about your next vehicle purchase.
            </p>
          </div>
        </div>
      </section>

      {/* Main Pricing Section */}
      <section className={`py-16 ${styles.pricingContent}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                Simple, Honest Pricing
              </h2>
              <p className="text-gray-600 max-w-3xl mx-auto">
                Choose the report level that meets your needs. One-time payment, instant access, no subscriptions or hidden fees.
              </p>
            </div>

            {/* Pricing Component */}
            <Pricing />

            {/* Value Proposition */}
            <div className="mt-20 grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="text-primary-500 mb-4">
                  <FaShieldAlt size={36} />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  Trusted Information
                </h3>
                <p className="text-gray-600">
                  Our reports compile data from multiple reliable sources to give you the most accurate
                  vehicle history available.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="text-primary-500 mb-4">
                  <FaCreditCard size={36} />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  Secure Payment
                </h3>
                <p className="text-gray-600">
                  All transactions are processed through secure payment gateways with encryption to protect
                  your financial information.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="text-primary-500 mb-4">
                  <FaCheckCircle size={36} />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  Instant Delivery
                </h3>
                <p className="text-gray-600">
                  Get your vehicle history report instantly after purchase. No waiting, no delays - just
                  immediate access to the information you need.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={`py-16 ${styles.faqSection}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-gray-600">
                Have questions about our pricing? Find answers to common questions below.
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <FaQuestionCircle className="text-primary-500 mr-2" />
                  Are there any recurring charges?
                </h3>
                <p className="text-gray-600">
                  No. All Vin Clearance reports are one-time purchases. You pay once and receive immediate access to your report with no ongoing charges.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <FaQuestionCircle className="text-primary-500 mr-2" />
                  How long do I have access to my report?
                </h3>
                <p className="text-gray-600">
                  Your report is available for download immediately after purchase and remains accessible in your account for 30 days.
                  We recommend downloading and saving your report for future reference.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <FaQuestionCircle className="text-primary-500 mr-2" />
                  Do you offer refunds?
                </h3>
                <p className="text-gray-600">
                  We offer refunds in specific circumstances. Please refer to our <Link href="/refund" className="text-primary-500 hover:underline">Refund Policy</Link> for
                  detailed information about our refund process.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <FaQuestionCircle className="text-primary-500 mr-2" />
                  What payment methods do you accept?
                </h3>
                <p className="text-gray-600">
                  We accept all major credit cards including Visa, MasterCard, American Express, and Discover.
                  All transactions are secured with 256-bit SSL encryption.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-50 to-secondary-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Start Your Vehicle History Search
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Don't take chances with your next vehicle purchase. Get the facts with a Vin Clearance report.
            </p>
            <Link
              href="/get-report"
              className="btn btn-primary btn-lg inline-block px-8 py-4 text-lg"
            >
              Get Your Report Now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
