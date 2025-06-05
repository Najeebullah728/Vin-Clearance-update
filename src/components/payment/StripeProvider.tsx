'use client';

import React from 'react';
import { Elements, ElementsOptions } from '@stripe/react-stripe-js';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';

// Initialize Stripe with enhanced configuration
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!, {
  // Enhanced Stripe.js configuration for better performance and security
  locale: 'auto',
  apiVersion: '2024-12-18.acacia',
});

interface StripeProviderProps {
  children: React.ReactNode;
  clientSecret?: string;
  locale?: string;
}

const StripeProvider: React.FC<StripeProviderProps> = ({
  children,
  clientSecret,
  locale = 'auto'
}) => {
  // Enhanced appearance configuration with modern design
  const options: StripeElementsOptions = {
    clientSecret,
    locale: locale as any,
    appearance: {
      theme: 'stripe' as const,
      variables: {
        // Primary colors
        colorPrimary: '#3b82f6',
        colorBackground: '#ffffff',
        colorText: '#1f2937',
        colorDanger: '#ef4444',
        colorSuccess: '#10b981',
        colorWarning: '#f59e0b',

        // Typography
        fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSizeBase: '16px',
        fontWeightNormal: '400',
        fontWeightMedium: '500',
        fontWeightBold: '600',

        // Spacing and layout
        spacingUnit: '4px',
        spacingGridRow: '20px',
        spacingGridColumn: '20px',

        // Border and radius
        borderRadius: '8px',
        borderWidth: '1px',

        // Focus and interaction states
        focusBoxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
        focusOutline: 'none',

        // Enhanced color palette
        colorTextSecondary: '#6b7280',
        colorTextPlaceholder: '#9ca3af',
        colorIconDefault: '#6b7280',
        colorIconHover: '#374151',

        // Background variations
        colorBackgroundDeemphasized: '#f9fafb',
        colorBackgroundSecondary: '#f3f4f6',
      },
      rules: {
        // Input field styling
        '.Input': {
          border: '1px solid #d1d5db',
          padding: '14px 16px',
          fontSize: '16px',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          transition: 'all 0.2s ease-in-out',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        },

        // Focus state
        '.Input:focus': {
          border: '1px solid #3b82f6',
          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          outline: 'none',
        },

        // Hover state
        '.Input:hover': {
          borderColor: '#9ca3af',
        },

        // Invalid state
        '.Input--invalid': {
          border: '1px solid #ef4444',
          boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)',
        },

        // Complete state
        '.Input--complete': {
          border: '1px solid #10b981',
          backgroundColor: '#f0fdf4',
        },

        // Label styling
        '.Label': {
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '8px',
          display: 'block',
        },

        // Error message styling
        '.Error': {
          color: '#ef4444',
          fontSize: '14px',
          marginTop: '6px',
          fontWeight: '400',
          lineHeight: '1.4',
        },

        // Tab styling for payment methods
        '.Tab': {
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          padding: '12px 16px',
          backgroundColor: '#ffffff',
          transition: 'all 0.2s ease-in-out',
          cursor: 'pointer',
        },

        '.Tab:hover': {
          backgroundColor: '#f9fafb',
          borderColor: '#9ca3af',
        },

        '.Tab--selected': {
          border: '1px solid #3b82f6',
          backgroundColor: '#eff6ff',
          color: '#1d4ed8',
        },

        // Payment method icons
        '.TabIcon': {
          color: '#6b7280',
        },

        '.TabIcon--selected': {
          color: '#3b82f6',
        },

        // Loading state
        '.Spinner': {
          color: '#3b82f6',
        },

        // Block styling for grouped elements
        '.Block': {
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          backgroundColor: '#ffffff',
          padding: '16px',
          marginBottom: '16px',
        },

        // Enhanced checkbox and radio styling
        '.Checkbox': {
          borderRadius: '4px',
          border: '1px solid #d1d5db',
        },

        '.Checkbox:checked': {
          backgroundColor: '#3b82f6',
          borderColor: '#3b82f6',
        },

        // Terms and conditions styling
        '.TermsText': {
          fontSize: '13px',
          color: '#6b7280',
          lineHeight: '1.5',
        },
      },
    },
    // Enhanced loader configuration
    loader: 'auto',
  };

  return (
    <Elements stripe={stripePromise} options={clientSecret ? options : { locale: locale as any }}>
      {children}
    </Elements>
  );
};

export default StripeProvider;
