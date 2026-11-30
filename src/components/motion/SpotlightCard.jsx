'use client';

import { useRef } from 'react';
import { cn } from '../../lib/utils';

/** Card with a soft light that follows the pointer (set via CSS variables, no re-renders). */
export default function SpotlightCard({ className, glow = 'rgba(36,64,142,0.05)', children, ...props }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div
      ref={ref}
      onPointerMove={move}
      style={{ '--glow': glow }}
      className={cn('spotlight group relative overflow-hidden', className)}
      {...props}
    >
      <span className="spotlight-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
