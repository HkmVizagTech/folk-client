import { useRef } from 'react';
import { gsap, useGSAP, SplitText, prefersReducedMotion } from '../../../lib/motion';

/**
 * Hero choreography.
 *  1. Entrance: headline lines rise out of masks, copy splits by line, art scales in.
 *  2. Scroll: as the hero leaves, the art drifts and zooms, copy lifts and fades, the mandala turns.
 */
export const useHeroMotion = () => {
  const scope = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const q = (name) => gsap.utils.toArray(`[data-hero="${name}"]`, scope.current);

    const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
    intro
      .from(q('kicker'), { autoAlpha: 0, y: 20, duration: 0.7 })
      .from(q('line'), { yPercent: 115, duration: 1.1, stagger: 0.14 }, '-=0.4')
      .from(q('art'), { autoAlpha: 0, scale: 0.9, y: 40, duration: 1.4, ease: 'power3.out' }, 0.2)
      .from(q('cta'), { autoAlpha: 0, y: 22, duration: 0.7, stagger: 0.1, clearProps: 'all' }, '-=0.7')
      .from(q('float'), { autoAlpha: 0, scale: 0.7, duration: 0.7, stagger: 0.15, ease: 'back.out(1.7)' }, '-=0.6')
      .from(q('cue'), { autoAlpha: 0, y: -10, duration: 0.6 }, '-=0.3');

    const copy = q('copy')[0];
    if (copy) {
      SplitText.create(copy, {
        type: 'lines', mask: 'lines', maskClass: 'split-mask', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.55 }),
      });
    }

    // Idle motion
    gsap.to(q('float'), { y: -10, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.6, from: 'random' } });

    // Scroll-driven exit
    const st = { trigger: scope.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.timeline({ scrollTrigger: st, defaults: { ease: 'none' } })
      .to(q('art-inner'), { yPercent: 14, scale: 1.14 }, 0)
      .to(q('art'), { yPercent: -8 }, 0)
      .to(q('content'), { yPercent: -6 }, 0)
      .to(q('mandala'), { rotation: 90, yPercent: 10 }, 0)
      .to(q('glow'), { yPercent: -30, autoAlpha: 0.4 }, 0);
  }, { scope });
  return scope;
};
