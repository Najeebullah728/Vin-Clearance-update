import Link from 'next/link';
import { FaShieldAlt, FaBalanceScale } from 'react-icons/fa';
import styles from './terms.module.css';

export const metadata = {
  title: 'Terms & Conditions - Vin Clearance',
  description: 'Read the Terms & Conditions for using Vin Clearance vehicle history report services.',
};

export default function TermsAndConditions() {
  const lastUpdated = 'January 15, 2024';

  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.termsHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.termsHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.termsTitle}`}>
              Terms & Conditions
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
                <li className="text-gray-600">Terms & Conditions</li>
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
              <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center text-gray-800">
                User Agreement
              </h2>

              <div className="text-center mb-8">
                <span className={styles.lastUpdated}>Last Updated: {lastUpdated}</span>
              </div>

              <p className="mb-6">
                By accessing or using the Vin Clearance website, services, or any applications (including mobile applications) made available by Vin Clearance (together, the "Service"), you agree to be bound by these terms of service ("Terms of Service"). The Service is owned or controlled by Vin Clearance ("Vin Clearance", "we", or "us").
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>1. Introduction</h3>
              <p>
                These Terms and Conditions govern your use of our website and services. By accessing or using our services, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>2. Acceptance of Terms</h3>
              <p>
                By creating an account or using any part of our services, you are agreeing to these Terms and our Privacy Policy. If you are using our services on behalf of a business or entity, you represent that you have the authority to bind that business or entity to these Terms.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>3. Use of Collected Information</h3>
              <p>
                The information we collect from you may be used for the following purposes:
              </p>
              <ul className={styles.legalList}>
                <li>To provide and maintain our service</li>
                <li>To notify you about changes to our service</li>
                <li>To allow you to participate in interactive features</li>
                <li>To provide customer support</li>
                <li>To gather analysis or valuable information to improve our service</li>
                <li>To monitor the usage of our service</li>
                <li>To detect, prevent and address technical issues</li>
              </ul>
              <p>
                We may also use your information to contact you with newsletters, marketing or promotional materials and other information that may be of interest to you. You may opt out of receiving any, or all, of these communications from us by following the unsubscribe link.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>4. Security Measures</h3>
              <p>
                We value your trust in providing us your personal information, thus we are striving to use commercially acceptable means of protecting it. But remember that no method of transmission over the internet, or method of electronic storage is 100% secure and reliable, and we cannot guarantee its absolute security.
              </p>

              <div className={styles.infoBox}>
                <h4 className="font-bold mb-2">Security Commitment</h4>
                <p className="mb-0">
                  Vin Clearance employs industry-standard security measures to protect your personal and payment information. All transactions are processed through secure encryption, and we regularly update our security protocols to maintain the highest level of data protection.
                </p>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>5. Cookies</h3>
              <p>
                We use cookies to collect information and improve our services. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our Service.
              </p>

              <div className={styles.iconContainer}>
                <FaShieldAlt className={styles.icon} />
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>6. Third-Party Links</h3>
              <p>
                Our Service may contain links to third-party websites or services that are not owned or controlled by Vin Clearance. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third-party websites or services. You further acknowledge and agree that Vin Clearance shall not be responsible or liable, directly or indirectly, for any damage or loss caused or alleged to be caused by or in connection with the use of or reliance on any such content, goods, or services available on or through any such websites or services.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>7. Do Not Track Requests</h3>
              <p>
                We do not currently respond to Do Not Track (DNT) signals as there is no common industry standard for compliance. We may revisit this policy as standards develop.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>8. Children's Online Privacy Protection Act Compliance</h3>
              <p>
                Our Service does not address anyone under the age of 13. We do not knowingly collect personally identifiable information from children under 13. If you are a parent or guardian and you are aware that your child has provided us with personal data, please contact us. If we become aware that we have collected personal data from children without verification of parental consent, we take steps to remove that information from our servers.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>9. Modification of Information</h3>
              <p>
                You can review, update, or delete the information associated with your account at any time by logging into your account settings. If you would like to delete your account entirely, please contact us.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>10. Intellectual Property</h3>
              <p>
                The Service and its original content, features, and functionality are and will remain the exclusive property of Vin Clearance and its licensors. The Service is protected by copyright, trademark, and other laws of both the United States and foreign countries. Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of Vin Clearance.
              </p>

              <div className={styles.warningBox}>
                <h4 className="font-bold mb-2">Important Notice</h4>
                <p className="mb-0">
                  All content provided through our vehicle history reports is for informational purposes only. While we strive for accuracy, we cannot guarantee that all information is complete or current. Always conduct a physical inspection and consider having a qualified mechanic review any vehicle before purchase.
                </p>
              </div>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>11. Limitation of Liability</h3>
              <p>
                In no event shall Vin Clearance, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the Service; (ii) any conduct or content of any third party on the Service; (iii) any content obtained from the Service; and (iv) unauthorized access, use or alteration of your transmissions or content, whether based on warranty, contract, tort (including negligence) or any other legal theory, whether or not we have been informed of the possibility of such damage.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>12. Consent to Privacy Policy</h3>
              <p>
                By using our Service, you consent to our <Link href="/privacy" className="text-primary-500 hover:text-primary-700">Privacy Policy</Link>, which outlines how we collect, use, and disclose your information.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>13. Changes to Terms and Conditions</h3>
              <p>
                We may update our Terms and Conditions from time to time. We will notify you of any changes by posting the new Terms and Conditions on this page and updating the "last updated" date. You are advised to review these Terms and Conditions periodically for any changes. Changes to these Terms and Conditions are effective when they are posted on this page.
              </p>

              <h3 className={`text-xl font-bold ${styles.sectionTitle}`}>14. Contact Information</h3>
              <p>
                If you have any questions about these Terms and Conditions, please contact us at:
              </p>
              <ul className={styles.legalList}>
                <li>Email: support@vinclearance.com</li>
                <li>Address: 8 The Green, Ste A, Dover, DE 19901</li>
              </ul>

              <div className={styles.iconContainer}>
                <FaBalanceScale className={styles.icon} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
