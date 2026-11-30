import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP } from '../../../lib/motion';
import { useSplitReveal } from '../../../hooks/useSplitReveal';
import Photo from '../../../components/ui/Photo';
import { PILLARS } from '../lib/content';

const PILLAR_PHOTOS = ['pillar-guidance', 'pillar-sadhana', 'pillar-seva', 'pillar-yatras'];

/**
 * Four pillars as a pinned scroll story. On desktop the section holds the
 * screen while scrolling swaps one pillar for the next and fills the progress
 * rail; on phones and for reduced motion it is a plain stacked list.
 */
const PillarsSection = ({ onLoginClick }) => {
  const root = useRef(null);
  const heading = useSplitReveal();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const panels = gsap.utils.toArray('[data-pillar]', root.current);
      const ticks = gsap.utils.toArray('[data-tick]', root.current);
      const fill = root.current.querySelector('[data-fill]');
      const count = root.current.querySelector('[data-count]');
      gsap.set(panels.slice(1), { autoAlpha: 0, y: 70 });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: `+=${panels.length * 70}%`, pin: true, scrub: 0.7, anticipatePin: 1 },
      });
      tl.fromTo(fill, { scaleY: 0.02 }, { scaleY: 1, ease: 'none', duration: panels.length - 1 }, 0);
      panels.slice(1).forEach((panel, i) => {
        const t = i + 0.15;
        tl.to(panels[i], { autoAlpha: 0, y: -70, duration: 0.7 }, t)
          .fromTo(panel, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.7 }, t + 0.25)
          .to(ticks[i], { opacity: 0.35, scale: 1, duration: 0.3 }, t)
          .to(ticks[i + 1], { opacity: 1, scale: 1.25, duration: 0.3 }, t + 0.25)
          .call(() => { count.textContent = `0${i + 2}`; }, null, t + 0.4);
      });
      tl.to({}, { duration: 0.35 });
      gsap.set(ticks[0], { opacity: 1, scale: 1.25 });
    });
    return () => mm.revert();
  }, { scope: root });

  // The outer div stays put: GSAP wraps the pinned section in its own spacer, and React must not
  // see that wrapper as a direct child of the page (it would break later sibling inserts).
  return (
    <div>
    <section ref={root} id="pillars" className="relative isolate overflow-hidden bg-blush/60 text-ink lg:flex lg:h-screen lg:items-center">
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-0">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-5">
            <p className="kicker">What we actually do</p>
            <h2 ref={heading} className="mt-3 font-display text-[clamp(1.9rem,3.8vw,2.9rem)] font-semibold leading-[1.15]">
              Four pillars the club is <span className="text-saffron">built on.</span>
            </h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-muted">
              Guidance, daily practice, service and the calendar. Each one holds the others up, which is why we do not run them separately.
            </p>
            <div className="mt-10 hidden items-center gap-5 lg:flex" aria-hidden="true">
              <div className="relative h-40 w-px bg-ink/10">
                <div data-fill className="absolute inset-x-0 top-0 h-full origin-top scale-y-[0.02] bg-gradient-to-b from-marigold to-saffron" />
              </div>
              <div className="flex h-40 flex-col justify-between">
                {PILLARS.map((p) => (
                  <span key={p.title} data-tick className="block h-2.5 w-2.5 origin-left rounded-full bg-marigold opacity-35" />
                ))}
              </div>
              <p className="font-display text-[44px] font-semibold leading-none text-ink">
                <span data-count>01</span><span className="text-[20px] text-ink/30"> / 0{PILLARS.length}</span>
              </p>
            </div>
          </div>

          <div className="relative grid gap-5 lg:col-span-7 lg:block lg:h-[440px]">
            {PILLARS.map(({ title, body, Icon }, i) => (
              <article
                key={title}
                data-pillar
                className="relative overflow-hidden rounded-3xl border border-line bg-white p-7 shadow-premium-xl sm:p-9 lg:absolute lg:inset-0 lg:grid lg:grid-cols-[1fr_230px] lg:items-center lg:gap-8 lg:p-10"
              >
                <span className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] font-bold leading-none text-saffron/[0.08] lg:text-[13rem]" aria-hidden="true">0{i + 1}</span>
                <div className="relative z-10">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-paper text-navy">
                  <Icon size={26} aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-[clamp(1.6rem,2.8vw,2.3rem)] font-semibold text-ink">{title}</h3>
                <p className="mt-4 max-w-xl text-[16px] leading-[1.75] text-ink-muted sm:text-[17px]">{body}</p>
                <button
                  type="button"
                  onClick={onLoginClick}
                  className="mt-7 inline-flex min-h-[44px] w-fit items-center gap-2 text-[13px] font-bold uppercase tracking-label text-saffron-dark transition-colors hover:text-ink"
                >
                  Get started <ArrowUpRight size={16} aria-hidden="true" />
                </button>
                </div>
                <Photo name={PILLAR_PHOTOS[i]} alt="" className="mt-6 hidden aspect-[3/4] w-full rounded-2xl lg:mt-0 lg:block" />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
};

export default PillarsSection;
