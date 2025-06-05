import Link from 'next/link';
import { FaShieldAlt, FaLock, FaCookieBite, FaUserShield } from 'react-icons/fa';
import styles from './privacy.module.css';

export const metadata = {
  title: 'Privacy Policy - Vin Clearance',
  description: 'Learn how Vin Clearance collects, uses, and protects your personal information.',
};

export default function PrivacyPolicy() {
  const lastUpdated = 'March 10, 2025';

  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.privacyHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.privacyHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.privacyTitle}`}>
              Privacy Policy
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
                <li className="text-gray-600">Privacy Policy</li>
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
              <div className="text-center mb-8">
                <span className={styles.lastUpdated}>Last Updated: {lastUpdated}</span>
              </div>

              <p className="mb-6">
                At Vin Clearance, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website and services.
              </p>

              <div className={styles.iconContainer}>
                <FaUserShield className={styles.icon} />
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Information We Collect</h3>
              <p>
                We collect personal information when you interact with our website, such as when you register, place an order, respond to surveys, fill out forms, or subscribe to our newsletter. This information may include your email address, name, mailing address, phone number.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>How We Use Your Information</h3>
              <p>
                We utilize the information collected in the following ways:
              </p>
              <ul className={styles.privacyList}>
                <li><strong>Personalization:</strong> To tailor our services and communications to your needs.</li>
                <li><strong>Website Improvement:</strong> To enhance our website based on your feedback and interactions.</li>
                <li><strong>Customer Service:</strong> To address your support and service inquiries more effectively.</li>
                <li><strong>Transaction Processing:</strong> To complete your purchases securely. We do not share your information with third parties except to fulfill your requests.</li>
                <li><strong>Site Features:</strong> To manage surveys, promotions, or contests.</li>
                <li><strong>Email Communication:</strong> To send updates related to your orders, and occasional news about our company and services. You can unsubscribe at any time via the instructions provided in our emails.</li>
              </ul>

              <div className={styles.iconContainer}>
                <FaLock className={styles.icon} />
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Protection of Your Information</h3>
              <p>
                We use robust security measures to protect your personal information during transmission and storage. Secure Socket Layer (SSL) technology encrypts sensitive information such as credit card details. Access to this information is restricted to authorized personnel only. No private information is retained post-transaction.
              </p>

              <div className={styles.infoBox}>
                <h4 className="font-bold mb-2">Security Commitment</h4>
                <p className="mb-0">
                  AutoFactCheck employs industry-standard security measures to protect your personal and payment information. All transactions are processed through secure encryption, and we regularly update our security protocols to maintain the highest level of data protection.
                </p>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Use of Cookies</h3>
              <p>
                We use cookies to enhance your browsing experience, save your preferences, and analyze site traffic. Cookies help us understand user behavior and improve our site. You can manage or disable cookies through your browser settings, but doing so may affect site functionality.
              </p>

              <div className={styles.iconContainer}>
                <FaCookieBite className={styles.icon} />
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Disclosure to Third Parties</h3>
              <p>
                We do not sell, trade, or transfer personal information to external parties, except to trusted partners who assist in operating our website and services under strict confidentiality agreements. We may disclose information to comply with legal obligations, protect rights, or ensure safety. Non-personally identifiable information may be shared with third parties for marketing and analysis.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Third-Party Links</h3>
              <p>
                Our site may contain links to third-party sites with their own privacy policies. We are not responsible for the content or privacy practices of these sites but welcome any feedback.
              </p>

              <div className={styles.warningBox}>
                <h4 className="font-bold mb-2">Important Notice</h4>
                <p className="mb-0">
                  When you leave our website and visit third-party sites, we encourage you to read their privacy policies. AutoFactCheck cannot be held responsible for the privacy practices of other websites, even if you accessed them through links on our site.
                </p>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Children's Privacy</h3>
              <p>
                In accordance with the Children's Online Privacy Protection Act (COPPA), we do not collect information from individuals under 13 years old. If you are a minor and wish to delete any information you have provided, please contact us at support@vinclearance.com.
              </p>

              <div className={styles.iconContainer}>
                <FaShieldAlt className={styles.icon} />
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Policy Updates</h3>
              <p>
                Any changes to this privacy policy will be posted on this page with an updated modification date. The current policy was last updated on {lastUpdated}.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>Contact Us</h3>
              <p>
                For questions regarding this privacy policy, please contact us at:
              </p>
              <ul className={styles.privacyList}>
                <li>Email: support@vinclearance.com</li>
                <li>Website: <Link href="/contact" className="text-primary-500 hover:text-primary-700">vinclearance.com/contact</Link></li>
              </ul>

              <div className={styles.infoBox}>
                <h4 className="font-bold mb-2">Your Privacy Rights</h4>
                <p className="mb-0">
                  You have the right to access, correct, or delete your personal information at any time. To exercise these rights, please contact us using the information provided above. We will respond to your request within a reasonable timeframe.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
