'use client';

import { useMemo, useRef } from 'react';
import { useFirestore } from '../hooks/useFirestore';
import { PhotoFallbackContext } from '../components/ui/Photo';

const STATIC = ['/hero.png', '/krishna_toy.png'];

/** Collects real images already published on the site so empty photo slots can borrow them (each once). */
export default function PhotoFallbacks({ children }) {
  const { data: events } = useFirestore('events');
  const claimed = useRef(new Map());
  const value = useMemo(() => {
    // Yatra covers are text-heavy posters, so only event photos join the static photographs.
    const urls = (events || []).map((e) => e.img).filter((u) => typeof u === 'string' && /^https?:\/\//.test(u));
    const pool = [...new Set([...urls, ...STATIC])];
    const claim = (name) => {
      if (!claimed.current.has(name)) claimed.current.set(name, claimed.current.size);
      return pool[claimed.current.get(name)];
    };
    return { pool, claim };
  }, [events]);
  return <PhotoFallbackContext.Provider value={value}>{children}</PhotoFallbackContext.Provider>;
}
