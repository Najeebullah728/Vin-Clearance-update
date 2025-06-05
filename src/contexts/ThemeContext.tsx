'use client';

import React, { createContext, useContext, ReactNode } from 'react';

// Simplified theme context that only supports light mode
interface ThemeContextType {
  mode: 'light';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const value: ThemeContextType = {
    mode: 'light',
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}

// Hook for getting light theme styles only
export function useThemeStyles() {
  return {
    mode: 'light' as const,
    isLight: true,

    // Light theme class combinations
    bg: 'bg-white',
    bgSecondary: 'bg-gray-50',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    textMuted: 'text-gray-500',
    border: 'border-gray-200',
    borderSecondary: 'border-gray-300',

    // Interactive elements
    hover: 'hover:bg-gray-100',
    focus: 'focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
    focusRing: 'focus:ring-offset-white',

    // Cards and containers
    card: 'bg-white border-gray-200',
    cardHover: 'hover:bg-gray-50 hover:border-gray-300',
  };
}

// Higher-order component for theme-aware components (light theme only)
export function withTheme<P extends object>(
  Component: React.ComponentType<P>
) {
  const ThemedComponent = (props: P) => {
    const theme = useTheme();
    const styles = useThemeStyles();

    return (
      <Component
        {...props}
        theme={theme}
        themeStyles={styles}
      />
    );
  };

  ThemedComponent.displayName = `withTheme(${Component.displayName || Component.name})`;

  return ThemedComponent;
}

// CSS-in-JS style generator for light theme only
export function createThemeStyles() {
  return {
    primary: '#0066ff',
    secondary: '#ffe600',
    background: '#ffffff',
    surface: '#f9fafb',
    text: '#1f2937',
    textSecondary: '#4b5563',
    border: '#e5e7eb',
  };
}
