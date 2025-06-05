'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FaSearch } from 'react-icons/fa';
import LoadingSpinner from './LoadingSpinner';
import styles from './HeroSection.module.css';

const HeroSection = () => {
  const router = useRouter();
  const [vin, setVin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (vin.length !== 17) {
      alert('Please enter a valid 17-character VIN');
      return;
    }

    setIsLoading(true);

    try {
      // Check if this VIN already exists in our database
      const response = await fetch(`/api/reports/search?vin=${vin}`);
      const data = await response.json();

      // If we have reports for this VIN, we could show a different page
      // or just proceed to the get-report page
      console.log('VIN search results:', data);

      // Redirect to get-report page with the VIN
      router.push(`/get-report?vin=${vin}`);
    } catch (error) {
      console.error('Error checking VIN:', error);
      // Still redirect even if there's an error
      router.push(`/get-report?vin=${vin}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className={`py-16 md:py-24 bg-gradient-primary ${styles.heroSection}`}>
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center">
          {/* Left side - Text and VIN input */}
          <div className={`md:w-1/2 mb-10 md:mb-0 animate-slideInLeft ${styles.heroContent}`}>
            <h1 className={`mb-6 ${styles.heroTitle}`}>
              Uncover Your Vehicle's Complete History
              <div className="animate-fadeIn-delay-300">
                <span className={`text-primary-500 hover-glow inline-block`}> Trusted.</span>
                <span className={`text-secondary-500 hover-glow inline-block`}> Comprehensive.</span>
                <span className={`text-primary-500 hover-glow inline-block`}> Instant.</span>
              </div>
            </h1>

            <p className={`text-lg text-gray-600 mb-8 animate-fadeIn-delay-600 ${styles.heroDescription}`}>
              Make confident vehicle purchasing decisions with detailed reports covering accidents, title history, previous owners, and more. Powered by official NMVTIS data sources.
            </p>

            <form onSubmit={handleSubmit} className={`w-full max-w-md animate-fadeIn-delay-900 ${styles.searchForm}`}>
              <div className="flex flex-col sm:flex-row">
                <div className={`relative flex-grow mb-4 sm:mb-0 sm:mr-4 ${styles.inputWrapper}`}>
                  <input
                    type="text"
                    placeholder="Enter VIN (17 characters)"
                    className={`input-field focus-visible:focus ${styles.inputField}`}
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    maxLength={17}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className={`btn btn-primary flex items-center justify-center hover-scale focus-visible:focus ${styles.searchButton}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner size="sm" color="white" />
                      <span className="ml-2">Processing...</span>
                    </>
                  ) : (
                    <>
                      <FaSearch className="mr-2" />
                      Get Report Now
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right side - Image */}
          <div className="md:w-1/2 flex justify-center animate-slideInRight">
            <div className={`relative w-full max-w-lg ${styles.imageWrapper}`}>
              <div className={`absolute top-0 -left-4 w-72 h-72 bg-secondary-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob ${styles.blobAnimation}`}></div>
              <div className={`absolute top-0 -right-4 w-72 h-72 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000 ${styles.blobAnimation}`}></div>
              <div className={`absolute -bottom-8 left-20 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000 ${styles.blobAnimation}`}></div>
              <div className="relative hover-scale transition-all duration-500">
                <Image
                  src="/car-report.svg"
                  alt="Vehicle History Report"
                  width={500}
                  height={400}
                  className={`relative rounded-xl shadow-custom ${styles.heroImage}`}
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
