import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP } from '../../../lib/motion';
import { useSplitReveal } from '../../../hooks/useSplitReveal';
import Photo from '../../../components/ui/Photo';
import { PILLARS } from '../lib/content';

const PILLAR_PHOTOS = ['guide-mentor', 'program-sadhana', 'seva-meals', 'program-yatras'];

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
            <div className="mt-10 hidden items-stretch gap-5 lg:flex" aria-hidden="true">
              <div className="relative w-px self-stretch bg-ink/10">
                <div data-fill className="absolute inset-x-0 top-0 h-full origin-top scale-y-[0.02] bg-saffron" />
              </div>
              <ul className="flex flex-col gap-4 py-0.5">
                {PILLARS.map((p, i) => (
                  <li key={p.title} className="flex items-center gap-3">
                    <span data-tick className="block h-2.5 w-2.5 origin-left rounded-full bg-saffron opacity-35" />
                    <span className="text-[14px] font-semibold text-ink-soft">0{i + 1} · {p.title}</span>
                  </li>
                ))}
              </ul>
              <p className="ml-auto self-end font-display text-[44px] font-semibold leading-none text-ink">
                <span data-count>01</span><span className="text-[20px] text-ink/30"> / 0{PILLARS.length}</span>
              </p>
            </div>
          </div>

          <div className="relative grid gap-5 lg:col-span-7 lg:w-full lg:max-w-[640px] lg:justify-self-end lg:[&>*]:col-start-1 lg:[&>*]:row-start-1">
            {PILLARS.map(({ title, body, Icon }, i) => (
              <article
                key={title}
                data-pillar
                className="relative flex flex-col overflow-hidden rounded-[2rem] border border-line bg-white p-3 shadow-premium-xl sm:p-4"
              >
                {/* The whole picture, never cropped: 3:2 is the shape the photos are made in. */}
                <div className="relative aspect-[3/2] w-full shrink-0">
                  <Photo name={PILLAR_PHOTOS[i]} alt="" className="absolute inset-0 h-full w-full rounded-3xl" />
                  <span className="absolute left-3 top-3 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-premium-sm">Pillar 0{i + 1}</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 px-2 pb-2 pt-4 sm:px-3 lg:pt-5">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage text-navy">
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-[clamp(1.3rem,2.2vw,1.75rem)] font-semibold leading-[1.15] tracking-tight text-ink">{title}</h3>
                    </div>
                    <p className="mt-3 text-[15px] leading-[1.65] text-ink-muted lg:line-clamp-3">{body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onLoginClick}
                    className="inline-flex min-h-[48px] w-fit items-center gap-2 whitespace-nowrap rounded-full bg-navy px-6 text-[14px] font-semibold text-white transition hover:bg-navy-600 active:scale-[0.98]"
                  >
                    Get started <ArrowUpRight size={17} aria-hidden="true" />
                  </button>
                </div>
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
