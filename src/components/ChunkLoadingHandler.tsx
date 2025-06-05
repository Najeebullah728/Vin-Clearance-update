'use client';

import { useEffect } from 'react';

export default function ChunkLoadingHandler() {
  useEffect(() => {
    // Handle chunk loading errors globally
    const handleChunkError = (event: ErrorEvent) => {
      const error = event.error;
      
      // Check if it's a chunk loading error
      if (
        error &&
        (error.message?.includes('Loading chunk') ||
         error.message?.includes('ChunkLoadError') ||
         error.name === 'ChunkLoadError')
      ) {
        console.warn('Chunk loading failed, attempting to reload:', error.message);
        
        // Clear service worker cache and reload
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations().then(registrations => {
            registrations.forEach(registration => {
              registration.unregister();
            });
            // Reload after clearing service worker
            setTimeout(() => {
              window.location.reload();
            }, 100);
          });
        } else {
          // Fallback reload if no service worker
          window.location.reload();
        }
      }
    };

    // Handle unhandled promise rejections (chunk loading failures)
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason;
      
      if (
        error &&
        typeof error === 'object' &&
        (error.message?.includes('Loading chunk') ||
         error.message?.includes('ChunkLoadError') ||
         error.name === 'ChunkLoadError')
      ) {
        console.warn('Chunk loading promise rejected, attempting to reload:', error.message);
        event.preventDefault(); // Prevent the error from being logged
        
        // Clear caches and reload
        if ('caches' in window) {
          caches.keys().then(names => {
            const chunkCaches = names.filter(name => 
              name.includes('static-js-assets') || 
              name.includes('_next') ||
              name.includes('webpack')
            );
            
            Promise.all(chunkCaches.map(name => caches.delete(name)))
              .then(() => {
                window.location.reload();
              });
          });
        } else {
          window.location.reload();
        }
      }
    };

    // Add event listeners
    window.addEventListener('error', handleChunkError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    // Cleanup
    return () => {
      window.removeEventListener('error', handleChunkError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  useEffect(() => {
    // Handle dynamic import failures
    const originalImport = window.__webpack_require__;
    
    if (originalImport) {
      // Override webpack's chunk loading to handle failures
      const originalEnsure = originalImport.e;
      
      if (originalEnsure) {
        originalImport.e = function(chunkId: string) {
          return originalEnsure.call(this, chunkId).catch((error: Error) => {
            console.warn(`Failed to load chunk ${chunkId}, reloading page:`, error);
            
            // Clear chunk-related caches
            if ('caches' in window) {
              caches.keys().then(names => {
                const chunkCaches = names.filter(name => 
                  name.includes('static-js-assets') || 
                  name.includes('_next')
                );
                
                Promise.all(chunkCaches.map(name => caches.delete(name)))
                  .then(() => {
                    window.location.reload();
                  });
              });
            } else {
              window.location.reload();
            }
            
            throw error;
          });
        };
      }
    }
  }, []);

  useEffect(() => {
    // Monitor for stale chunks on navigation
    const handleBeforeUnload = () => {
      // Clear any stale chunk references
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => {
            if (name.includes('static-js-assets')) {
              // Don't wait for this to complete
              caches.delete(name);
            }
          });
        });
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    // Check for app updates and clear cache if needed
    const checkForUpdates = () => {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.addEventListener('message', event => {
          if (event.data && event.data.type === 'CACHE_UPDATED') {
            console.log('App updated, clearing chunk cache');
            
            // Clear JavaScript chunk cache when app updates
            if ('caches' in window) {
              caches.keys().then(names => {
                const jsChunkCaches = names.filter(name => 
                  name.includes('static-js-assets')
                );
                
                Promise.all(jsChunkCaches.map(name => caches.delete(name)));
              });
            }
          }
        });
      }
    };

    checkForUpdates();
  }, []);

  // This component doesn't render anything
  return null;
}

// Extend window interface for webpack
declare global {
  interface Window {
    __webpack_require__?: any;
  }
}
