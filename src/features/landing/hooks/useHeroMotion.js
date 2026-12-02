import { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../../lib/motion';

/** Hero entrance: the masthead fades in, the club name rises out of its mask, the rest follows. */
export const useHeroMotion = () => {
  const scope = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const q = (name) => gsap.utils.toArray(`[data-hero="${name}"]`, scope.current);
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from(q('kicker'), { autoAlpha: 0, y: 12, duration: 0.6 })
      .from(q('line'), { yPercent: 105, duration: 1.2 }, 0.1)
      .from(q('copy'), { autoAlpha: 0, y: 24, duration: 0.8 }, 0.5)
      .from(q('cta'), { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.1, clearProps: 'all' }, 0.65);
  }, { scope });
  return scope;
};
