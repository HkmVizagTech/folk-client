'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// The signed-in app only exists in the browser. Until it has mounted, `fallback` (plain server-rendered HTML supplied by the
// page: the yatra's details, the list of yatras ...) is what visitors and search engines see instead of a blank screen.
const App = dynamic(() => import('../App').then((m) => {
  const Inner = m.default;
  return function Mounted({ onMount }) {
    useEffect(() => { onMount(); }, [onMount]);
    return <Inner />;
  };
}), { ssr: false, loading: () => null });

/** Client-only entry for the authenticated app (dashboards, admin, tools). */
export default function AppRoute({ fallback = null }) {
  const [ready, setReady] = useState(false);
  return (
    <>
      {!ready && fallback}
      <App onMount={() => setReady(true)} />
    </>
  );
}
