import Link from 'next/link';
import { FaUndo, FaCheckCircle, FaTimesCircle, FaEnvelope, FaGlobe } from 'react-icons/fa';
import styles from './refund.module.css';

export const metadata = {
  title: 'Refund Policy - Vin Clearance',
  description: 'Learn about the Vin Clearance refund policy, including how to request a refund and our commitment to customer satisfaction.',
};

export default function RefundPolicy() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.refundHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.refundHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.refundTitle}`}>
              Refund Policy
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
                <li className="text-gray-600">Refund Policy</li>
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
                <FaUndo className={styles.icon} />
              </div>

              <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center text-gray-800">
                Our Commitment to Your Satisfaction
              </h2>

              <p className="mb-6">
                At Vin Clearance, we are committed to providing you with accurate and comprehensive Vehicle History Reports from an Authorized NMVTIS Provider. Your satisfaction is our priority, and we aim to ensure that your experience with our services exceeds your expectations. To support this, we offer a transparent and hassle-free refund policy.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Full Refund Guarantee</h3>
              <p>
                We want you to be fully satisfied with your purchase. If you are not happy with the Vehicle History Report you receive, we offer a 100% money-back guarantee within the first 3 days of your purchase.
              </p>

              <div className={styles.infoBox}>
                <h4 className="font-bold mb-2">Customer Satisfaction Guarantee</h4>
                <p className="mb-0">
                  Your satisfaction is important to us. We stand behind the quality of our reports and want to ensure you have a positive experience with Vin Clearance.
                </p>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>How to Request a Refund</h3>
              <p>
                Requesting a refund is simple. Please contact our support team at support@vinclearance.com. We will guide you through the refund process and address any questions or concerns you may have.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Refund Processing</h3>
              <p>
                After receiving your refund request, our team will review it promptly. You can expect your refund to be processed within 3 working days. The time it takes for the funds to appear in your account may vary depending on your payment method and financial institution.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Customer Satisfaction is Our Priority</h3>
              <p>
                We strive to provide you with reliable and accurate vehicle history information. If you are dissatisfied with our services for any reason, please contact us. We value your feedback and are dedicated to resolving any issues.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Your Trust in Us</h3>
              <p>
                We understand that trust is crucial in every transaction. Our transparent refund policy is designed to build and maintain that trust. We are confident in the quality of our Vehicle History Reports and are here to support you if you need a refund.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Valid Refund Reasons</h3>
              <ul className={styles.validList}>
                <li>You received an empty report.</li>
                <li>You cannot open your report or receive an error message.</li>
                <li>You were charged twice for the same report.</li>
              </ul>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Invalid Refund Reasons</h3>
              <ul className={styles.invalidList}>
                <li>Inaccuracies in a report.</li>
                <li>Incomplete report.</li>
                <li>Untimely report.</li>
              </ul>

              <div className={styles.warningBox}>
                <h4 className="font-bold mb-2">Important Notice</h4>
                <p className="mb-0">
                  While we strive for accuracy in our reports, we cannot guarantee that all information is complete or current as it depends on the data available from our sources. Please review our Terms & Conditions for more details on the limitations of our service.
                </p>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Contact Us</h3>
              <p>
                For any refund requests, questions, or assistance, please reach out to our support team at:
              </p>

              <div className="mt-4">
                <div className={styles.contactItem}>
                  <FaEnvelope className={styles.contactIcon} />
                  <span>Email: <a href="mailto:support@vinclearance.com" className="text-primary-500 hover:text-primary-700">support@vinclearance.com</a></span>
                </div>
                <div className={styles.contactItem}>
                  <FaGlobe className={styles.contactIcon} />
                  <span>Website: <Link href="/contact" className="text-primary-500 hover:text-primary-700">vinclearance.com/contact</Link></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
