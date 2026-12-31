'use client';

import { useEffect } from 'react';

interface PwaRegistrarProps {
  cacheKey?: string;
}

export function PwaRegistrar({ cacheKey }: PwaRegistrarProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Record last loaded timestamp for offline display
    if (cacheKey) {
      try {
        window.localStorage.setItem(
          `xps_last_loaded_${cacheKey}`,
          new Date().toISOString(),
        );
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Service worker registration failure should not block rendering
      });
    }
  }, [cacheKey]);

  return null;
}
