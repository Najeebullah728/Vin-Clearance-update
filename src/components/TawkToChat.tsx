'use client';

import { useEffect, useState } from 'react';

/**
 * Tawk.to Chat Widget Component
 * This component loads the Tawk.to chat widget only on the client side
 * to prevent hydration mismatches
 */
const TawkToChat: React.FC = () => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Set client flag after component mounts
    setIsClient(true);

    // Load Tawk.to script only on client side
    if (typeof window !== 'undefined') {
      // Initialize Tawk_API
      (window as any).Tawk_API = (window as any).Tawk_API || {};
      (window as any).Tawk_LoadStart = new Date();

      // Create and inject the script
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://embed.tawk.to/6839f46f0bac62190cef2470/1ish65ks8';
      script.charset = 'UTF-8';
      script.setAttribute('crossorigin', '*');

      // Find the first script tag and insert before it
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        // Fallback: append to head
        document.head.appendChild(script);
      }
    }
  }, []);

  // Don't render anything during SSR
  if (!isClient) {
    return null;
  }

  // Return empty div that Tawk.to can use
  return <div id="tawk-to-container" style={{ display: 'none' }} />;
};

export default TawkToChat;
