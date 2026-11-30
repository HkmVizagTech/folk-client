import CountUp from '../../../components/motion/CountUp';
import { HERO_STATS } from '../lib/content';

/** Four numbers on tiles that count up as they scroll into view. */
const StatsBand = () => (
  <section id="numbers" className="relative scroll-mt-16 bg-paper">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-14 sm:px-6 sm:gap-4 lg:grid-cols-4 lg:px-8 lg:py-20">
      {HERO_STATS.map((s, i) => (
        <div
          key={s.label}
          data-reveal
          className={`rounded-2xl border p-6 sm:p-8 ${i === 0 ? 'border-navy/10 bg-navy-50 text-navy' : 'border-line bg-white'}`}
        >
          <p className={`font-display text-[clamp(2.4rem,4.6vw,3.8rem)] font-semibold leading-none tabular-nums tracking-tight ${i === 0 ? 'text-navy' : 'text-ink'}`}>
            <CountUp value={s.value} suffix={s.suffix} />
          </p>
          <p className={`mt-4 text-[13px] font-semibold uppercase tracking-[0.12em] ${i === 0 ? 'text-navy/70' : 'text-ink-muted'}`}>{s.label}</p>
        </div>
      ))}
    </div>
  </section>
);

export default StatsBand;
