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
            <div data-hero="content" className="mx-auto max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pt-32 lg:px-8 lg:pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p data-hero="kicker" className="inline-flex items-center gap-2 rounded-full bg-saffron-100 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-saffron-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden="true" />
              HKM Vizag · Youth Club
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,5.6vw,4.2rem)] font-semibold leading-[1.12] tracking-[-0.02em]">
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
            {/* Photo collage: every photo keeps its own 3:2 frame, so nothing is cropped away. */}
            <div className="mx-auto grid w-full max-w-[560px] grid-cols-2 gap-3 sm:gap-4 lg:ml-auto">
              <div className="relative col-span-2">
                <Photo name="program-festivals-v2" fallback="/krishna_toy.png" alt="Young devotees dancing and playing mridanga and karatalas at a temple festival" priority className="aspect-[3/2] w-full rounded-[2rem] border-[5px] border-white shadow-premium-xl" position="center" />
                <div className="absolute bottom-3 left-3 rounded-2xl bg-white px-4 py-2.5 shadow-premium-xl sm:bottom-4 sm:left-4">
                  <span className="text-[11.5px] font-semibold uppercase leading-tight tracking-[0.08em] text-ink-muted">Weekly FOLK class<br />Gita · kirtan · prasadam</span>
                </div>
              </div>
              <Photo name="program-sadhana" fallback="/krishna_toy.png" alt="A young man chanting japa on a rooftop at sunrise" className="aspect-[3/2] w-full rounded-[1.75rem] border-[5px] border-white shadow-premium-xl" position="center" />
              <Photo name="weekly-class" fallback="/krishna_toy.png" alt="Youth listening to a Bhagavad-gita class at the weekly FOLK session" className="mt-6 aspect-[3/2] w-full rounded-[1.75rem] border-[5px] border-white shadow-premium-xl" position="center" />
            </div>
          </div>
        </div>

        <dl data-hero="cta" className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {HERO_STATS.map((s, i) => (
            <div key={s.label} className={`flex flex-col-reverse rounded-3xl px-6 py-5 ${['bg-saffron-100', 'bg-blush', 'bg-marigold-light/55', 'bg-sage'][i % 4]}`}>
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
