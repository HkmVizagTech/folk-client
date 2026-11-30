'use client';

import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

/** Hairline at the very top of the page that fills as you read. */
export default function ScrollProgress() {
  const bar = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(bar.current, { scaleX: 0 }, {
      scaleX: 1, ease: 'none', transformOrigin: '0 50%',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.2 },
    });
  });
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-saffron via-marigold to-saffron" />
    </div>
  );
}
