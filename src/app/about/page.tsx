import Link from 'next/link';
import { FaCheckCircle, FaShieldAlt, FaDatabase, FaFileAlt, FaUserTie } from 'react-icons/fa';
import styles from './about.module.css';

export const metadata = {
  title: 'About Us - Vin Clearance',
  description: 'Learn about Vin Clearance, our mission, values, and the team behind our comprehensive vehicle history reports.',
};

export default function AboutUs() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-20 bg-gradient-primary ${styles.aboutHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.aboutHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.aboutTitle}`}>
              About Us
            </h1>
            <nav className={`flex justify-center text-sm md:text-base mb-8 ${styles.breadcrumb}`}>
              <ol className="flex items-center space-x-2">
                <li>
                  <Link href="/" className="text-primary-500 hover:text-primary-700">
                    Home
                  </Link>
                </li>
                <li>
                  <span className="text-gray-500 mx-2">/</span>
                </li>
                <li className="text-gray-600">About Us</li>
              </ol>
            </nav>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className={`py-12 md:py-16 ${styles.mainContent}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">About Us</h2>

            <div className={`prose prose-lg max-w-none ${styles.contentBox}`}>
              <p className="mb-6 animate-fadeIn">
                At Vin Clearance, we believe every car buyer deserves access to complete, accurate vehicle history information.
                Since our founding, we&apos;ve been committed to providing transparent, reliable vehicle reports that help
                consumers make confident purchasing decisions.
              </p>

              <p className="mb-6 animate-fadeIn-delay-300">
                Buying a vehicle is one of life&apos;s major investments. Our comprehensive reports, powered by official
                NMVTIS (National Motor Vehicle Title Information System) data, reveal critical information about a
                vehicle&apos;s past including accidents, title issues, previous owners, and service records.
              </p>

              <div className="my-10 bg-gray-50 p-6 rounded-lg shadow-sm hover-lift">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">
                  What sets Vin Clearance apart:
                </h3>

                <ul className="space-y-4">
                  <li className="flex items-start hover:translate-x-2 transition-transform duration-300">
                    <FaCheckCircle className="text-primary-500 mt-1 mr-3 flex-shrink-0 animate-pulse-slow" />
                    <div>
                      <strong className="font-medium">Official Data Sources:</strong> Direct access to NMVTIS and other government databases for verified information.
                    </div>
                  </li>

                  <li className="flex items-start hover:translate-x-2 transition-transform duration-300">
                    <FaCheckCircle className="text-primary-500 mt-1 mr-3 flex-shrink-0 animate-pulse-slow" />
                    <div>
                      <strong className="font-medium">Instant Delivery:</strong> Receive your complete report immediately after purchase, 24/7.
                    </div>
                  </li>

                  <li className="flex items-start hover:translate-x-2 transition-transform duration-300">
                    <FaCheckCircle className="text-primary-500 mt-1 mr-3 flex-shrink-0 animate-pulse-slow" />
                    <div>
                      <strong className="font-medium">Accident Information:</strong> We&apos;ll let you know if the vehicle has been in accidents or had damage repairs.
                    </div>
                  </li>

                  <li className="flex items-start hover:translate-x-2 transition-transform duration-300">
                    <FaCheckCircle className="text-primary-500 mt-1 mr-3 flex-shrink-0 animate-pulse-slow" />
                    <div>
                      <strong className="font-medium">Mileage Verification:</strong> Check that the odometer reading of the vehicle matches its record to detect potential fraud.
                    </div>
                  </li>
                </ul>
              </div>

              <p className="mb-6 animate-fadeIn-delay-600">
                At Vin Clearance, we are committed to providing you with accurate, reliable, and comprehensive vehicle history information. Our team of experts is dedicated to ensuring that you have all the information you need to make an informed decision when buying or selling a vehicle. We believe in transparency and trust, which is why we only use data from trusted sources and provide you with detailed reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">
              Why Choose Vin Clearance?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className={`bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow ${styles.featureCard}`}>
                <div className="flex items-center mb-4">
                  <FaShieldAlt className="text-primary-500 mr-3 text-xl" />
                  <h3 className="text-xl font-semibold text-gray-800">Trusted Source</h3>
                </div>
                <p className="text-gray-600">
                  Our vehicle history reports are highly reliable and come from official sources.
                </p>
              </div>

              <div className={`bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow ${styles.featureCard}`}>
                <div className="flex items-center mb-4">
                  <FaDatabase className="text-primary-500 mr-3 text-xl" />
                  <h3 className="text-xl font-semibold text-gray-800">Comprehensive Data</h3>
                </div>
                <p className="text-gray-600">
                  Our reports include information from a wide range of reliable sources.
                </p>
              </div>

              <div className={`bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow ${styles.featureCard}`}>
                <div className="flex items-center mb-4">
                  <FaFileAlt className="text-primary-500 mr-3 text-xl" />
                  <h3 className="text-xl font-semibold text-gray-800">Easy to Understand</h3>
                </div>
                <p className="text-gray-600">
                  Our reports are designed to be easy to read and understand, with clear explanations.
                </p>
              </div>

              <div className={`bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow ${styles.featureCard}`}>
                <div className="flex items-center mb-4">
                  <FaUserTie className="text-primary-500 mr-3 text-xl" />
                  <h3 className="text-xl font-semibold text-gray-800">Customer Support</h3>
                </div>
                <p className="text-gray-600">
                  Our dedicated support team is available to help you with any questions or concerns.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Contact Us Section */}
      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4 text-gray-800">
              Get Started Today
            </h2>

            <p className="mb-8 text-gray-600">
              Ready to make an informed vehicle purchase? Get the complete history of any car, truck, or motorcycle with our comprehensive reports.
            </p>

            <Link
              href="/get-report"
              className="btn btn-primary inline-block px-8 py-3 text-lg"
            >
              Get Your Report
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
