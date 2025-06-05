'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaMapMarkerAlt, FaEnvelope } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 animate-fadeIn">
      <div className="container mx-auto py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Details */}
          <div className="animate-fadeIn">
            <h3 className="text-white font-semibold text-lg mb-6 relative after:content-[''] after:absolute after:bottom-[-8px] after:left-0 after:w-12 after:h-[2px] after:bg-gradient-to-r after:from-primary-500 after:to-secondary-500">
              Contact Details
            </h3>
            <div className="flex flex-col mb-6">
              <Image
                src="/images/logo-white.png"
                alt="Vin Clearance Logo"
                width={160}
                height={32}
                className="mb-3"
              />
              <p className="text-sm text-gray-400 max-w-xs">
                Trusted VIN reports for smarter decisions. Get comprehensive vehicle history reports instantly.
              </p>
            </div>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-start">
                <FaMapMarkerAlt className="text-primary-300 mr-3 mt-1" />
                <span>8 The Green, Ste A, Dover, DE 19901</span>
              </div>
              <div className="flex items-center">
                <FaEnvelope className="text-primary-300 mr-3" />
                <a href="mailto:support@vinclearance.com" className="hover:text-primary-300 transition-colors">
                  support@vinclearance.com
                </a>
              </div>
            </div>
          </div>

          {/* Legal Links */}
          <div className="animate-fadeIn">
            <div className="space-y-3">
              <Link href="/terms" className="block text-gray-400 hover:text-primary-300 transition-colors">
                <span className="text-primary-300 mr-2">›</span> Terms & Conditions
              </Link>
              <Link href="/privacy" className="block text-gray-400 hover:text-primary-300 transition-colors">
                <span className="text-primary-300 mr-2">›</span> Privacy Policy
              </Link>
              <Link href="/refund" className="block text-gray-400 hover:text-primary-300 transition-colors">
                <span className="text-primary-300 mr-2">›</span> Refund Policy
              </Link>
              <Link href="/shipping" className="block text-gray-400 hover:text-primary-300 transition-colors">
                <span className="text-primary-300 mr-2">›</span> Shipping Policy
              </Link>
            </div>
          </div>

          {/* Newsletter */}
          <div className="animate-fadeIn">
            <h3 className="text-white font-semibold text-lg mb-6 relative after:content-[''] after:absolute after:bottom-[-8px] after:left-0 after:w-12 after:h-[2px] after:bg-gradient-to-r after:from-primary-500 after:to-secondary-500">
              Newsletter
            </h3>
            <p className="text-gray-400 mb-4">
              Enter your email address and get our offers and plans in to your inbox.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Email Address..."
                className="bg-gray-800 text-gray-300 px-4 py-2 rounded-l-md border-0 focus:ring-2 focus:ring-primary-500 focus:outline-none w-full"
              />
              <button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-r-md transition-colors uppercase text-sm font-semibold">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm mb-4 md:mb-0">
            &copy; {currentYear} Vin Clearance. All rights reserved.
          </p>

          <div className="flex space-x-4">
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-500 hover:text-white transition-all"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-500 hover:text-white transition-all"
              aria-label="Twitter"
            >
              <FaTwitter />
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-500 hover:text-white transition-all"
              aria-label="LinkedIn"
            >
              <FaLinkedinIn />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
