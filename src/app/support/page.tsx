'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaChevronDown,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin
} from 'react-icons/fa';
import styles from './support.module.css';

export default function Support() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    if (activeFaq === index) {
      setActiveFaq(null);
    } else {
      setActiveFaq(index);
    }
  };

  const faqs = [
    {
      question: "What is a Vehicle History Report?",
      answer: "A Vehicle History Report is a detailed document that provides information about a vehicle's past, including accidents, title information, odometer readings, and previous ownership. It helps buyers make informed decisions before purchasing a used vehicle."
    },
    {
      question: "What is the Report Validity Period?",
      answer: "Our Vehicle History Reports are valid for 30 days from the date of purchase. During this period, you can access and download your report as many times as needed. After 30 days, you may need to purchase a new report to get the most up-to-date information."
    },
    {
      question: "How quickly can I view information on my vehicle?",
      answer: "Once you enter your VIN and complete the purchase, your Vehicle History Report is generated instantly. You can view, download, and print your report immediately after payment is processed."
    },
    {
      question: "Can I use a Report from Vin Clearance for Insurance?",
      answer: "While our reports provide comprehensive vehicle history information, insurance companies may have specific requirements for documentation. We recommend checking with your insurance provider to determine if our reports meet their specific needs."
    },
    {
      question: "What Do You Do With My Personal Information?",
      answer: "We take your privacy seriously. Your personal information is used solely for processing your order and providing customer support. We do not sell or share your information with third parties for marketing purposes. Please refer to our Privacy Policy for more details."
    }
  ];

  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.supportHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.supportHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.supportTitle}`}>
              Support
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
                <li className="text-gray-600">Support</li>
              </ol>
            </nav>
          </div>
        </div>
      </section>

      {/* Support Center */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className={`p-8 md:p-10 ${styles.supportCenter}`}>
              <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800">
                Support Center
              </h2>

              <p className="text-gray-600 mb-6">
                We're here to assist you with any questions or concerns you may have about our vehicle history reports. Our dedicated support team is available to help you navigate through our services and provide solutions to your queries.
              </p>

              <div className={styles.contactInfo}>
                <h3 className="text-xl font-semibold mb-4 text-gray-800">
                  Contact Us
                </h3>

                <div className={styles.contactItem}>
                  <FaEnvelope className={`text-xl ${styles.contactIcon}`} />
                  <div>
                    <p className="font-medium text-gray-800">Email:</p>
                    <a href="mailto:support@vinclearance.com" className="text-primary-500 hover:text-primary-600">
                      support@vinclearance.com
                    </a>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <FaPhone className={`text-xl ${styles.contactIcon}`} />
                  <div>
                    <p className="font-medium text-gray-800">Phone:</p>
                    <a href="tel:+18001234567" className="text-primary-500 hover:text-primary-600">
                      1-800-123-4567
                    </a>
                    <p className="text-sm text-gray-500">
                      Monday to Friday, 9am to 5pm EST
                    </p>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <FaMapMarkerAlt className={`text-xl ${styles.contactIcon}`} />
                  <div>
                    <p className="font-medium text-gray-800">Address:</p>
                    <p className="text-gray-600">
                      123 Auto Plaza, Suite 101<br />
                      Carville, CA 90210
                    </p>
                  </div>
                </div>
              </div>

              {/* FAQ Section */}
              <div className={styles.faqSection}>
                <h3 className={`text-xl font-semibold text-gray-800 ${styles.faqTitle}`}>
                  Frequently Asked Questions
                </h3>

                <div className="mt-6">
                  {faqs.map((faq, index) => (
                    <div
                      key={index}
                      className={`${styles.faqItem} ${activeFaq === index ? styles.active : ''}`}
                    >
                      <div
                        className={styles.faqQuestion}
                        onClick={() => toggleFaq(index)}
                      >
                        <span>{faq.question}</span>
                        <FaChevronDown className={styles.faqIcon} />
                      </div>
                      <div className={styles.faqAnswer}>
                        <p className="text-gray-600">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feedback Section */}
            <div className={styles.feedbackSection}>
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                <div>
                  <h3 className={`text-xl font-semibold text-gray-800 ${styles.feedbackTitle}`}>
                    Feedback
                  </h3>
                  <p className="text-gray-600 max-w-2xl">
                    We value your feedback and suggestions on how we can improve our services. If you have any ideas or encountered any issues while using our platform, please let us know. Your input helps us enhance the user experience for everyone.
                  </p>
                </div>
                <div className="mt-6 md:mt-0">
                  <Image
                    src="/feedback-icon.svg"
                    alt="Feedback"
                    width={120}
                    height={120}
                    className="opacity-80"
                  />
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href="#"
                  className="btn btn-primary inline-flex items-center"
                >
                  Send Feedback
                  <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                  </svg>
                </Link>
              </div>
            </div>

            {/* Stay Connected Section */}
            <div className={styles.connectSection}>
              <h3 className={`text-xl font-semibold text-gray-800 ${styles.connectTitle}`}>
                Stay Connected
              </h3>
              <p className="text-gray-600 mb-4">
                Follow us on social media to stay updated with the latest news, features, and promotions.
              </p>

              <div className={styles.socialLinks}>
                <a href="#" className={styles.socialLink} aria-label="Facebook">
                  <FaFacebook className={`text-xl ${styles.socialIcon}`} />
                </a>
                <a href="#" className={styles.socialLink} aria-label="Twitter">
                  <FaTwitter className={`text-xl ${styles.socialIcon}`} />
                </a>
                <a href="#" className={styles.socialLink} aria-label="Instagram">
                  <FaInstagram className={`text-xl ${styles.socialIcon}`} />
                </a>
                <a href="#" className={styles.socialLink} aria-label="LinkedIn">
                  <FaLinkedin className={`text-xl ${styles.socialIcon}`} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
