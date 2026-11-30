'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthProvider } from '../context/AuthContext';
import { registerRouter } from '../lib/navigate';
import ServiceWorker from './ServiceWorker';
import PhotoFallbacks from './PhotoFallbacks';

/** Gives plain <a> helpers (SiteLink) access to the Next router. */
const RouterBridge = () => {
  const router = useRouter();
  useEffect(() => { registerRouter(router); }, [router]);
  return null;
};

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <RouterBridge />
      <ServiceWorker />
      <PhotoFallbacks>{children}</PhotoFallbacks>
    </AuthProvider>
  );
}
