import { useRef } from 'react';
import { Lotus } from '../../../../components/site/Ornament';
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../../../../lib/motion';

// The mantra in its traditional four lines of four names. "Krishna" and "Rama" are picked out; "Hare" stays soft.
const LINES = [
  'Hare Krishna Hare Krishna',
  'Krishna Krishna Hare Hare',
  'Hare Rama Hare Rama',
  'Rama Rama Hare Hare',
].map((l) => l.split(' '));

/** A fine string of japa beads with the head bead in the middle. */
const BeadString = () => (
  <div className="mx-auto flex max-w-md items-center justify-center gap-[7px] sm:gap-2.5" aria-hidden="true">
    {Array.from({ length: 13 }, (_, i) => (
      <span key={i} data-bead className="h-1.5 w-1.5 rounded-full bg-saffron/50" />
    ))}
    <span data-bead className="mx-1 h-3 w-3 rounded-full bg-saffron" />
    {Array.from({ length: 13 }, (_, i) => (
      <span key={i} data-bead className="h-1.5 w-1.5 rounded-full bg-saffron/50" />
    ))}
  </div>
);

/**
 * The maha-mantra, set quietly: two lines, maroon on the names, a string of
 * beads underneath. The words rise in one by one as it scrolls into view.
 */
const MahaMantraBand = () => {
  const ref = useRef(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const trigger = { trigger: ref.current, start: 'top 75%', once: true };
    gsap.from('[data-word]', { autoAlpha: 0, y: 14, duration: 0.6, ease: 'power3.out', stagger: 0.06, scrollTrigger: trigger });
    gsap.from('[data-bead]', { scale: 0, duration: 0.4, ease: 'back.out(2)', stagger: 0.035, delay: 0.5, scrollTrigger: trigger });
    ScrollTrigger.refresh();
  }, { scope: ref });

  return (
    <section ref={ref} id="mantra" className="relative overflow-hidden border-y border-ink/10 bg-sand px-4 py-14 text-ink sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-5xl text-center">
        <Lotus className="mx-auto h-5 w-auto text-saffron" />
        <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.2em] text-saffron-dark">The maha-mantra</p>

        <div className="mt-8 space-y-1.5 sm:mt-10 sm:space-y-2.5">
          {LINES.map((words, v) => (
            <p key={v} className={`text-[clamp(1.35rem,3.6vw,2.5rem)] font-medium leading-[1.25] tracking-tight ${v === 1 ? 'mb-5 sm:mb-7' : ''}`}>
              {words.map((w, i) => (
                <span key={i} data-word className={`inline-block px-[0.16em] ${w === 'Hare' ? 'text-ink/35' : 'font-semibold text-navy'}`}>{w}</span>
              ))}
            </p>
          ))}
        </div>

        <div className="mt-10 sm:mt-12"><BeadString /></div>

        <p className="mx-auto mt-8 max-w-lg text-[15.5px] leading-relaxed text-ink-muted">
          Sixteen words, sung and chanted by devotees around the world. It is the heart of everything we do at FOLK: chant, learn, serve and share.
        </p>
      </div>
    </section>
  );
};

export default MahaMantraBand;
