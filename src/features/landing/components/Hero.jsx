import { ArrowRight, ChevronRight, Flame, Sparkles } from 'lucide-react';
import { Button } from '../../../components/ui';
import Photo from '../../../components/ui/Photo';
import { useHeroMotion } from '../hooks/useHeroMotion';
import { HERO_STATS } from '../lib/content';
import Mandala from './Mandala';
import SiteLink from '../../../components/site/SiteLink';

const Chip = ({ className, Icon, label, value, tint = 'bg-sand text-navy' }) => (
  <div data-hero="float" className={`absolute flex items-center gap-3 rounded-2xl border border-white bg-white/95 p-3 pr-4 shadow-premium-xl ${className}`}>
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tint}`}><Icon size={18} aria-hidden="true" /></span>
    <span className="leading-tight">
      <span className="block text-[11px] font-semibold uppercase tracking-label text-ink-muted">{label}</span>
      <span className="block text-[14px] font-semibold text-ink">{value}</span>
    </span>
  </div>
);

const AVATARS = [
  ['AR', 'bg-blush text-navy'],
  ['BK', 'bg-sage text-ink-soft'],
  ['CS', 'bg-sand text-saffron-dark'],
  ['DV', 'bg-navy-100 text-navy'],
  ['GP', 'bg-marigold-light/50 text-ink-soft'],
];

/** Opening: headline and call to action on the left, a cluster of arched photographs on the right. */
const Hero = ({ onLoginClick }) => {
  const ref = useHeroMotion();
  return (
    <section ref={ref} className="hero-light relative isolate overflow-hidden text-ink">
      <Mandala data-hero="mandala" className="pointer-events-none absolute -right-64 -top-56 -z-10 w-[860px] max-w-none text-saffron/[0.10]" />

      <div data-hero="content" className="mx-auto max-w-7xl px-4 pb-16 pt-32 sm:px-6 sm:pt-36 lg:px-8 lg:pb-20">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <p data-hero="kicker" className="inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-white px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-saffron-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden="true" />
              HKM Vizag · Youth Empowerment Club
            </p>

            <h1 className="mt-6 font-display text-[clamp(2.5rem,5.2vw,4.3rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
              <span className="block overflow-hidden pb-2"><span data-hero="line" className="block text-ink">Find your circle,</span></span>
              <span className="block overflow-hidden pb-2"><span data-hero="line" className="block text-navy">grow in practice.</span></span>
            </h1>

            <p data-hero="copy" className="mt-6 max-w-lg text-[17px] leading-[1.75] text-ink-muted">
              The youth club of the Hare Krishna Movement, Visakhapatnam. Spiritual sessions,
              workshops, seva and yatras, with people your own age who actually show up.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button data-hero="cta" size="lg" onClick={onLoginClick} className="w-full sm:w-auto">
                Join the club <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button data-hero="cta" asChild size="lg" variant="secondary" className="w-full sm:w-auto">
                <SiteLink href="/events">Explore events <ChevronRight size={18} aria-hidden="true" /></SiteLink>
              </Button>
            </div>

            <div data-hero="cta" className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-2.5" aria-hidden="true">
                {AVATARS.map(([text, tone]) => (
                  <span key={text} className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-white text-[12px] font-semibold ${tone}`}>{text}</span>
                ))}
              </div>
              <p className="text-[14px] leading-snug text-ink-muted">
                <span className="block font-semibold text-ink">{HERO_STATS[0].value.toLocaleString('en-IN')}+ members</span>
                growing together across Vizag
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div data-hero="art" className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[520px] lg:ml-auto lg:h-[560px]">
              <div className="absolute right-0 top-0 h-[84%] w-[66%] overflow-hidden rounded-[2rem] shadow-premium-2xl ring-4 ring-white">
                <div data-hero="art-inner" className="h-full w-full">
                  <Photo name="hero-main" fallback="/krishna_toy.png" alt="Baby Krishna among lamps and lotuses" className="h-full w-full" priority />
                </div>
              </div>
              <Photo name="hero-seva" position="18% 60%" alt="Youth serving prasadam together" className="absolute bottom-[4%] left-0 h-[34%] w-[40%] rounded-[2rem] shadow-premium-xl ring-4 ring-white" />
              <Photo name="hero-kirtan" position="center 22%" alt="Friends singing kirtan" className="absolute left-[6%] top-[8%] h-[26%] w-[30%] rounded-[1.75rem] shadow-premium-xl ring-4 ring-white" />
              <Chip className="bottom-[10%] right-0 sm:-right-4" Icon={Flame} tint="bg-coral-50 text-coral-dark" label="Daily sadhana" value="15,000+ streaks" />
              <Chip className="left-[26%] top-0 hidden sm:flex" Icon={Sparkles} tint="bg-leaf-50 text-leaf-dark" label="Since 2016" value="One temple, one city" />
            </div>
          </div>
        </div>

        <dl data-hero="cta" className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-4">
          {HERO_STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse bg-white/90 px-5 py-5 sm:px-7">
              <dt className="mt-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{s.label}</dt>
              <dd className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-none tabular-nums tracking-tight text-ink">{s.value.toLocaleString('en-IN')}<span className="text-saffron">{s.suffix}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Hero;
