import Link from 'next/link';
import { FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-primary px-4">
      <div className="text-center max-w-xl animate-fadeIn">
        <div className="mb-8 flex justify-center">
          <FaExclamationTriangle className="text-secondary-500 text-6xl animate-pulse-slow" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-800">
          Page Not Found
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or never existed.
        </p>
        <Link 
          href="/" 
          className="btn btn-primary inline-flex items-center hover-scale focus-visible:focus"
        >
          <FaArrowLeft className="mr-2" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
