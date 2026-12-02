import { ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui';
import Photo from '../../../components/ui/Photo';
import { useHeroMotion } from '../hooks/useHeroMotion';
import { HERO_STATS } from '../lib/content';
import SiteLink from '../../../components/site/SiteLink';

/** Opening: a clear headline and call to action beside a framed photograph, with the numbers beneath. */
const Hero = ({ onLoginClick }) => {
  const ref = useHeroMotion();
  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-paper text-ink">
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-[420px] w-[420px] rounded-full bg-saffron-100/70 blur-3xl" aria-hidden="true" />
      <div data-hero="content" className="mx-auto max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pt-32 lg:px-8 lg:pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p data-hero="kicker" className="inline-flex items-center gap-2 rounded-full bg-saffron-50 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-saffron-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden="true" />
              HKM Vizag · Youth Club
            </p>
            <h1 className="mt-5 font-display text-[clamp(1.8rem,4.4vw,3.2rem)] font-semibold leading-[1.12] tracking-[-0.02em]">
              <span className="block overflow-hidden pb-1"><span data-hero="line" className="block">Find your circle,</span></span>
              <span className="block overflow-hidden pb-2"><span data-hero="line" className="block text-saffron">grow in practice.</span></span>
            </h1>
            <p data-hero="copy" className="mt-5 max-w-md text-[16px] leading-[1.7] text-ink-muted sm:text-[17px]">
              The youth club of the Hare Krishna Movement, Visakhapatnam. Sessions, seva and
              yatras with people your own age who actually show up.
            </p>
            <div data-hero="cta" className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={onLoginClick} className="w-full bg-saffron text-ink hover:bg-saffron-light sm:w-auto">Join the club <ArrowRight size={18} aria-hidden="true" /></Button>
              <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto">
                <SiteLink href="/events">Explore events <ChevronRight size={18} aria-hidden="true" /></SiteLink>
              </Button>
            </div>
          </div>

          <div data-hero="art" className="lg:col-span-6">
            <div className="relative mx-auto max-w-[440px] lg:ml-auto">
              <Photo name="hero-main" fallback="/krishna_toy.png" alt="A brass lamp glowing among marigolds and lotus buds in a temple courtyard" priority className="aspect-[4/5] w-full rounded-[2rem] border-[6px] border-white shadow-premium-2xl" position="center 72%" />
              <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-premium-xl">
                <span className="text-[22px] font-semibold leading-none text-navy">{HERO_STATS[0].value.toLocaleString('en-IN')}+</span>
                <span className="text-[12px] font-semibold uppercase leading-tight tracking-[0.08em] text-ink-muted">members<br />in Vizag</span>
              </div>
            </div>
          </div>
        </div>

        <dl data-hero="cta" className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {HERO_STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-2xl border border-line bg-white px-5 py-4">
              <dt className="mt-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{s.label}</dt>
              <dd className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold leading-none tabular-nums tracking-tight text-navy">{s.value.toLocaleString('en-IN')}<span className="text-saffron">{s.suffix}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Hero;
