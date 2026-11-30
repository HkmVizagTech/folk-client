'use client';

import dynamic from 'next/dynamic';

const App = dynamic(() => import('../App'), { ssr: false });

/** Client-only entry for the authenticated app (dashboards, admin, tools). */
export default function AppRoute() {
  return <App />;
}
