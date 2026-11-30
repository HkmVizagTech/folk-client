'use client';

import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

/** A number that counts up once, the first time it scrolls into view. */
export default function CountUp({ value, suffix = '', className }) {
  const el = useRef(null);
  useGSAP(() => {
    const node = el.current;
    const write = (n) => { node.textContent = `${Math.round(n).toLocaleString('en-IN')}${suffix}`; };
    if (prefersReducedMotion()) { write(value); return; }
    const state = { n: 0 };
    write(0);
    gsap.to(state, {
      n: value, duration: 2, ease: 'power3.out', onUpdate: () => write(state.n),
      scrollTrigger: { trigger: node, start: 'top 88%', once: true },
    });
  }, { dependencies: [value, suffix] });
  return <span ref={el} className={className}>{`${Number(value).toLocaleString('en-IN')}${suffix}`}</span>;
}
