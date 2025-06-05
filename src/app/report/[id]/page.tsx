'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaSpinner } from 'react-icons/fa';

export default function ReportRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to home page after a short delay
    const redirectTimer = setTimeout(() => {
      router.push('/');
    }, 1500);

    return () => clearTimeout(redirectTimer);
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-md text-center">
        <FaSpinner className="animate-spin text-4xl text-primary-500 mx-auto mb-4" />
        <h1 className="text-2xl font-semibold mb-2">Redirecting...</h1>
        <p className="text-gray-600 mb-4">
          Vehicle reports are now delivered directly to your email.
        </p>
        <p className="text-sm text-gray-500">
          You will be redirected to the home page shortly.
        </p>
      </div>
    </div>
  );
}
