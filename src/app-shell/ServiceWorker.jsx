'use client';

import { useEffect } from 'react';

/**
 * The old Vite build shipped a service worker that pre-cached /index.html.
 * Under Next.js that would pin visitors to stale HTML, so existing workers and
 * their caches are removed (public/sw.js is also a self-destructing worker for
 * browsers that only re-fetch it).
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.getRegistrations()
      .then((regs) => regs.forEach((r) => r.unregister()))
      .catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => keys.filter((k) => k.startsWith('folkvizag')).forEach((k) => caches.delete(k))).catch(() => {});
    }
  }, []);
  return null;
}
