import Link from 'next/link';
import { FaEnvelope, FaGlobe, FaFileAlt, FaInfoCircle, FaCheckCircle, FaDownload } from 'react-icons/fa';
import styles from './shipping.module.css';

export const metadata = {
  title: 'Shipping Policy - Vin Clearance',
  description: 'Learn about the Vin Clearance digital delivery process for vehicle history reports.',
};

export default function ShippingPolicy() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.shippingHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.shippingHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.shippingTitle}`}>
              Shipping Policy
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
                <li className="text-gray-600">Shipping Policy</li>
              </ol>
            </nav>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className={`py-12 md:py-16 ${styles.mainContent}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className={`prose prose-lg max-w-none ${styles.contentBox}`}>


              <div className={styles.iconContainer}>
                <FaFileAlt className={styles.icon} />
              </div>

              <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center text-gray-800">
                Digital Delivery Process
              </h2>

              <p className="mb-6">
                At AutoFactCheck, we provide instant digital delivery of all our vehicle history reports. Our streamlined process ensures you receive your report quickly and securely, without the need for physical shipping.
              </p>

              <div className={styles.infoBox}>
                <h4 className="font-bold mb-2">100% Digital Delivery</h4>
                <p className="mb-0">
                  All AutoFactCheck reports are delivered electronically via email. We do not offer physical shipping of reports, which allows us to provide instant access to the information you need.
                </p>
              </div>

              <div className={styles.stepContainer}>
                <div className={styles.step}>
                  <div className={styles.stepNumber}>1</div>
                  <div className={styles.stepContent}>
                    <h3 className={styles.stepTitle}>Choose Your Package</h3>
                    <p className="mb-0">
                      Select the package that best suits your needs for accessing a VIN report. All reports are delivered digitally via email—we do not offer physical shipping. Each VIN report is provided as a secure electronic document.
                    </p>
                  </div>
                </div>

                <div className={styles.step}>
                  <div className={styles.stepNumber}>2</div>
                  <div className={styles.stepContent}>
                    <h3 className={styles.stepTitle}>Verify Your Vehicle</h3>
                    <p className="mb-0">
                      Once you've selected your preferred package, you will be prompted to enter the Vehicle Identification Number (VIN) of the vehicle you want to check. After submission, the VIN will be processed and verified. A detailed VIN report will be generated and sent to the email address you provided during checkout.
                    </p>
                  </div>
                </div>

                <div className={styles.step}>
                  <div className={styles.stepNumber}>3</div>
                  <div className={styles.stepContent}>
                    <h3 className={styles.stepTitle}>Purchase Your Report</h3>
                    <p className="mb-0">
                      After verifying the vehicle and completing your purchase, your VIN report will be delivered promptly via email. You can download and access the report anytime at your convenience.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.noteBox}>
                <FaInfoCircle className={styles.noteIcon} size={24} />
                <div>
                  <p className="font-medium mb-0">
                    Note: As the VIN report is delivered electronically, no shipping fees apply.
                  </p>
                </div>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Benefits of Digital Delivery</h3>
              <ul className="list-disc pl-6 mb-6">
                <li>Instant access to your vehicle history report</li>
                <li>No waiting for physical mail delivery</li>
                <li>Environmentally friendly paperless option</li>
                <li>Secure delivery directly to your email</li>
                <li>Easy to save, print, or share as needed</li>
                <li>Access your report from any device</li>
              </ul>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Need Assistance?</h3>
              <p>
                For any questions or concerns regarding this process or our policy, please contact us at:
              </p>

              <div className="mt-4">
                <div className={styles.contactItem}>
                  <FaEnvelope className={styles.contactIcon} />
                  <span>Email: <a href="mailto:support@vinhistorycheck.com" className="text-primary-500 hover:text-primary-700">support@vinhistorycheck.com</a></span>
                </div>
                <div className={styles.contactItem}>
                  <FaGlobe className={styles.contactIcon} />
                  <span>Website: <Link href="/contact" className="text-primary-500 hover:text-primary-700">vinhistorycheck.com/contact</Link></span>
                </div>
              </div>

              <div className={styles.iconContainer}>
                <FaDownload className={styles.icon} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
