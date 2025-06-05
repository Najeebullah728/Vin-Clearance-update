import React from 'react';
import dynamic from 'next/dynamic';
import { ComponentProps } from '@/types';

// Lazy load heavy components with loading states and error handling
export const LazyChart = dynamic(
  () => import('react-chartjs-2').catch(error => {
    console.warn('Failed to load chart component:', error);
    // Return a fallback component
    return { default: () => <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">Chart component failed to load</div> };
  }),
  {
    loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg" />,
    ssr: false,
  }
);

export const LazyVinTrxDashboard = dynamic(
  () => import('./admin/VinTrxDashboard').catch(error => {
    console.warn('Failed to load VinTrx dashboard:', error);
    return { default: () => <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">Dashboard component failed to load</div> };
  }),
  {
    loading: () => (
      <div className="space-y-4">
        <div className="animate-pulse bg-gray-200 h-8 rounded w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 h-32 rounded-lg" />
          ))}
        </div>
      </div>
    ),
  }
);

// Reusable loading skeleton for admin components
function AdminLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="animate-pulse bg-gray-200 h-8 rounded w-1/4" />
        <div className="animate-pulse bg-gray-200 h-10 rounded w-32" />
      </div>
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <div className="animate-pulse bg-gray-200 h-6 rounded w-1/3" />
        </div>
        <div className="p-4 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="animate-pulse bg-gray-200 h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="animate-pulse bg-gray-200 h-4 rounded w-3/4" />
                <div className="animate-pulse bg-gray-200 h-3 rounded w-1/2" />
              </div>
              <div className="animate-pulse bg-gray-200 h-8 rounded w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Lazy load payment analytics components
export const LazyPaymentAnalytics = dynamic(
  () => import('./admin/PaymentAnalytics').catch(error => {
    console.warn('Failed to load payment analytics:', error);
    return { default: () => <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">Payment analytics component failed to load</div> };
  }),
  {
    loading: () => <AdminLoadingSkeleton />,
    ssr: false, // Analytics don't need SSR
  }
);

// Performance monitoring wrapper
export function withPerformanceMonitoring<T extends ComponentProps>(
  Component: React.ComponentType<T>,
  componentName: string
) {
  return function PerformanceMonitoredComponent(props: T) {
    React.useEffect(() => {
      if (typeof window !== 'undefined' && 'performance' in window) {
        const startTime = performance.now();

        return () => {
          const endTime = performance.now();
          const renderTime = endTime - startTime;

          if (renderTime > 100 && process.env.NODE_ENV === 'development') {
            // Only log in development
          }
        };
      }
    }, []);

    return <Component {...props} />;
  };
}
