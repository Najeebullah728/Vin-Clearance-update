'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaBars, FaTimes } from 'react-icons/fa';
import styles from './Header.module.css';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu when clicking outside or pressing escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isMenuOpen && !target.closest('header')) {
        setIsMenuOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscapeKey);
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-white shadow-md animate-fadeIn transition-colors duration-200 ${styles.header} ${isScrolled ? styles.headerScrolled : ''}`}
    >
      {/* Skip to content link for accessibility */}
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      <div className="container mx-auto py-2">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className={`flex items-center ${styles.logo}`}>
            <Image
              src="/images/logo.png"
              alt="Vin Clearance Logo"
              width={144}
              height={32}
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-5">
            <Link href="/" className="nav-link nav-link-active">
              Home
            </Link>
            <Link href="/about" className="nav-link">
              About Us
            </Link>
            <Link href="/pricing" className="nav-link">
              Pricing
            </Link>
            <Link href="/support" className="nav-link">
              Support
            </Link>
            <Link href="/contact" className="nav-link">
              Contact
            </Link>
            <Link
              href="/get-report"
              className="btn btn-primary ml-3 text-sm py-2 px-4"
              aria-label="Get vehicle history report"
            >
              Get Report
            </Link>
          </nav>

          {/* Mobile Menu Button with enhanced touch target */}
          <button
            className={`md:hidden text-gray-700 focus:outline-none hover:text-primary-500 transition-all duration-200 p-1.5 rounded-lg hover:bg-gray-100 active:scale-95 ${styles.mobileMenuButton}`}
            onClick={toggleMenu}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            style={{ minWidth: '40px', minHeight: '40px' }} // Ensure 40px minimum touch target
          >
            <span className={`transform transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`}>
              {isMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </span>
          </button>
        </div>

        {/* Mobile Navigation with enhanced animations */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
          <nav className={`mt-3 pb-3 border-t border-gray-100 pt-3 ${styles.mobileNav}`}>
            <div className="flex flex-col space-y-1">
              {[
                { href: '/', label: 'Home', active: true },
                { href: '/about', label: 'About Us' },
                { href: '/pricing', label: 'Pricing' },
                { href: '/support', label: 'Support' },
                { href: '/contact', label: 'Contact' },
              ].map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link ${item.active ? 'nav-link-active' : ''} py-2.5 px-4 rounded-lg transition-all duration-200 hover:bg-gray-50 active:scale-95 transform text-sm`}
                  onClick={() => setIsMenuOpen(false)}
                  style={{
                    animationDelay: `${index * 50}ms`,
                    minHeight: '40px', // Touch-friendly height
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {item.label}
                </Link>
              ))}

              {/* CTA Button with enhanced styling */}
              <Link
                href="/get-report"
                className="btn btn-primary text-center mt-3 py-2.5 px-5 rounded-lg font-semibold transition-all duration-200 active:scale-95 transform shadow-lg hover:shadow-xl text-sm"
                onClick={() => setIsMenuOpen(false)}
                style={{ minHeight: '40px' }}
                aria-label="Get vehicle history report"
              >
                Get Report
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
