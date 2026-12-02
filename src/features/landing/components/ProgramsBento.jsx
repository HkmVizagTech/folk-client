import { ArrowUpRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
import { PROGRAMS } from '../lib/content';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const TINTS = ['bg-saffron-50 text-saffron-dark', 'bg-sand text-navy', 'bg-sage text-leaf-dark', 'bg-blush text-coral-dark', 'bg-saffron-50 text-saffron-dark', 'bg-sand text-navy'];

const Card = ({ program, index }) => {
  const { title, meta, description, Icon } = program;
  return (
    <article data-reveal className="group flex flex-col rounded-3xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-premium-xl">
      <div className="flex items-center justify-between gap-3">
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${TINTS[index % TINTS.length]}`}><Icon size={22} aria-hidden="true" /></span>
        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-soft">{meta}</span>
      </div>
      <h3 className="mt-5 font-display text-[20px] font-semibold leading-snug tracking-tight text-ink">{title}</h3>
      <p className="mt-2 text-[15px] leading-[1.7] text-ink-muted">{description}</p>
    </article>
  );
};

/** Everything FOLK offers, as six clean cards. */
const ProgramsBento = () => (
  <LandingSection id="programs" tone="sand">
    <SectionHeading
      eyebrow="Programs"
      title="Something for every"
      accent="week of the year."
      body="From a Sunday kirtan to a six-day yatra, there is always a way in, and always someone to go with."
      action={(
        <SiteLink href="/programs" className="group inline-flex h-12 w-fit items-center gap-2 rounded-full border border-ink/15 bg-white pl-6 pr-4 text-[14px] font-semibold text-ink transition-colors hover:border-navy hover:bg-navy hover:text-white">
          All programs <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" aria-hidden="true" />
        </SiteLink>
      )}
    />
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {PROGRAMS.map((p, i) => <Card key={p.title} program={p} index={i} />)}
    </div>
  </LandingSection>
);

export default ProgramsBento;
