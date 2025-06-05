'use client';

import Link from 'next/link';
import { FaMapMarkerAlt, FaEnvelope, FaPhone, FaFacebookF, FaTwitter, FaLinkedinIn } from 'react-icons/fa';
import ContactForm from '@/components/ContactForm';
import styles from './contact.module.css';

export default function Contact() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className={`py-12 md:py-16 bg-gradient-primary ${styles.contactHero}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center max-w-4xl mx-auto ${styles.contactHeroContent}`}>
            <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-8 text-gray-800 ${styles.contactTitle}`}>
              Contact Us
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
                <li className="text-gray-600">Contact Us</li>
              </ol>
            </nav>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Contact Information */}
              <div className="lg:col-span-1">
                <div className={`p-8 bg-white rounded-lg shadow-md ${styles.contactInfo}`}>
                  <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    Get In Touch
                  </h2>

                  <p className="text-gray-600 mb-8">
                    Have questions about our vehicle history reports? Our team is here to help. Reach out to us using any of the methods below.
                  </p>

                  <div className="space-y-6">
                    <div className={styles.contactItem}>
                      <div className={styles.contactIconWrapper}>
                        <FaMapMarkerAlt className={styles.contactIcon} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Our Location</h3>
                        <p className="text-gray-600">
                          8 The Green, Ste A<br />
                          Dover, DE 19901
                        </p>
                      </div>
                    </div>

                    <div className={styles.contactItem}>
                      <div className={styles.contactIconWrapper}>
                        <FaEnvelope className={styles.contactIcon} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Email Us</h3>
                        <a
                          href="mailto:support@vinclearance.com"
                          className="text-primary-500 hover:text-primary-600"
                        >
                          support@vinclearance.com
                        </a>
                      </div>
                    </div>

                    <div className={styles.contactItem}>
                      <div className={styles.contactIconWrapper}>
                        <FaPhone className={styles.contactIcon} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Call Us</h3>
                        <a
                          href="tel:+18001234567"
                          className="text-primary-500 hover:text-primary-600"
                        >
                          1-800-123-4567
                        </a>
                        <p className="text-sm text-gray-500 mt-1">
                          Monday to Friday, 9am to 5pm EST
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={styles.socialLinks}>
                    <h3 className="font-semibold text-gray-800 mb-4">Connect With Us</h3>
                    <div className="flex space-x-4">
                      <a
                        href="#"
                        className={styles.socialLink}
                        aria-label="Facebook"
                      >
                        <FaFacebookF />
                      </a>
                      <a
                        href="#"
                        className={styles.socialLink}
                        aria-label="Twitter"
                      >
                        <FaTwitter />
                      </a>
                      <a
                        href="#"
                        className={styles.socialLink}
                        aria-label="LinkedIn"
                      >
                        <FaLinkedinIn />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="lg:col-span-2">
                <div className={`p-8 bg-white rounded-lg shadow-md ${styles.formWrapper}`}>
                  <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    Send Us a Message
                  </h2>

                  <p className="text-gray-600 mb-8">
                    Fill out the form below and we&apos;ll get back to you as soon as possible.
                  </p>

                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className={styles.mapWrapper}>
              <div className={styles.map}>
                <p className="text-center py-8 text-gray-500">
                  Map loading... If it doesn&apos;t appear, please visit
                  <a
                    href="https://goo.gl/maps/8TheGreenDoverDE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-500 hover:text-primary-600 ml-1"
                  >
                    8 The Green, Ste A, Dover, DE 19901
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
