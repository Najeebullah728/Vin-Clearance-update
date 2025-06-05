'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import PWA component with no SSR
const PWAInstallPrompt = dynamic(() => import('./PWAInstallPrompt'), {
  ssr: false,
  loading: () => null
});

export default function ClientOnlyPWA() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return <PWAInstallPrompt />;
}
