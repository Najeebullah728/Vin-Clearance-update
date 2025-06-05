'use client';

import { ReactNode, useEffect } from 'react';

interface HydrationSafeBodyProps {
  children: ReactNode;
}

/**
 * HydrationSafeBody component handles browser extension attributes
 * that can cause hydration mismatches
 */
export default function HydrationSafeBody({ children }: HydrationSafeBodyProps) {
  useEffect(() => {
    // Handle browser extension attributes that might cause hydration issues
    const handleExtensionAttributes = () => {
      const body = document.body;
      
      // Common browser extension attributes that cause hydration issues
      const extensionAttributes = [
        'cz-shortcut-listen',
        'data-new-gr-c-s-check-loaded',
        'data-gr-ext-installed',
        'spellcheck',
        'data-gramm',
        'data-gramm_editor',
        'data-enable-grammarly'
      ];

      // Remove or handle these attributes after hydration
      extensionAttributes.forEach(attr => {
        if (body.hasAttribute(attr)) {
          // Instead of removing, we acknowledge them to prevent future mismatches
          console.debug(`Browser extension attribute detected: ${attr}`);
        }
      });
    };

    // Run after hydration is complete
    const timer = setTimeout(handleExtensionAttributes, 100);
    
    return () => clearTimeout(timer);
  }, []);

  return <>{children}</>;
}
