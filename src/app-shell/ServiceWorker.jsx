'use client';

import { useEffect } from 'react';
import InstallPrompt from '../components/layout/InstallPrompt';

/**
 * Registers the app's service worker (public/sw.js). It never caches pages: it only lets the app install and shows an
 * offline page when there is no network, so visitors always get fresh pages. Old Vite-era caches are cleared here.
 * Also mounts the "Install app" card.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if ('caches' in window) {
      caches.keys().then((keys) => keys.filter((k) => k.startsWith('folkvizag')).forEach((k) => caches.delete(k))).catch(() => {});
    }
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return <InstallPrompt />;
}
