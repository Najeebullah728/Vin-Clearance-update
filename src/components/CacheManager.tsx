'use client';

import { useEffect } from 'react';

export default function CacheManager() {
  useEffect(() => {
    // Clear stale caches on app startup
    const clearStaleCache = async () => {
      if ('caches' in window) {
        try {
          const cacheNames = await caches.keys();
          
          // Clear old JavaScript chunk caches
          const staleCaches = cacheNames.filter(name => 
            name.includes('static-js-assets') && 
            !name.includes(process.env.NEXT_PUBLIC_BUILD_ID || '')
          );
          
          if (staleCaches.length > 0) {
            console.log('Clearing stale caches:', staleCaches);
            await Promise.all(staleCaches.map(name => caches.delete(name)));
          }
        } catch (error) {
          console.warn('Failed to clear stale caches:', error);
        }
      }
    };

    clearStaleCache();
  }, []);

  useEffect(() => {
    // Listen for app updates
    const handleAppUpdate = () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          console.log('Service worker updated, clearing chunk cache');
          
          // Clear JavaScript chunk cache when service worker updates
          if ('caches' in window) {
            caches.keys().then(names => {
              const jsChunkCaches = names.filter(name => 
                name.includes('static-js-assets')
              );
              
              Promise.all(jsChunkCaches.map(name => caches.delete(name)))
                .then(() => {
                  console.log('Chunk cache cleared after update');
                });
            });
          }
        });
      }
    };

    handleAppUpdate();
  }, []);

  useEffect(() => {
    // Periodically clean up old caches
    const cleanupInterval = setInterval(() => {
      if ('caches' in window) {
        caches.keys().then(names => {
          // Keep only recent caches
          const oldCaches = names.filter(name => {
            // Remove caches older than 1 hour for JS assets
            if (name.includes('static-js-assets')) {
              const cacheTime = name.split('-').pop();
              if (cacheTime && !isNaN(Number(cacheTime))) {
                const age = Date.now() - Number(cacheTime);
                return age > 60 * 60 * 1000; // 1 hour
              }
            }
            return false;
          });
          
          if (oldCaches.length > 0) {
            console.log('Cleaning up old caches:', oldCaches);
            Promise.all(oldCaches.map(name => caches.delete(name)));
          }
        });
      }
    }, 30 * 60 * 1000); // Check every 30 minutes

    return () => clearInterval(cleanupInterval);
  }, []);

  // This component doesn't render anything
  return null;
}
