import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
import { photoUrl } from '../../../lib/media';
import { PROGRAMS } from '../lib/content';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const PHOTOS = ['program-youth', 'program-sessions', 'program-workshops', 'program-festivals', 'program-seva', 'program-yatras'];
const TINTS = ['bg-saffron-50 text-saffron-dark', 'bg-sand text-navy', 'bg-sage text-leaf-dark', 'bg-blush text-coral-dark', 'bg-saffron-50 text-saffron-dark', 'bg-sand text-navy'];

/** A program photo when the file exists in the media bucket; renders nothing otherwise, so a card never shows an empty frame. */
const CardPhoto = ({ name }) => {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <img
      src={photoUrl(name)}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setOk(false)}
      className="mb-5 aspect-[5/4] w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
    />
  );
};

const Card = ({ program, index }) => {
  const { title, meta, description, Icon } = program;
  return (
    <article data-reveal className="group flex flex-col rounded-3xl border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-premium-xl sm:p-5">
      <CardPhoto name={PHOTOS[index]} />
      <div className="flex items-center justify-between gap-3 px-1">
        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${TINTS[index % TINTS.length]}`}><Icon size={20} aria-hidden="true" /></span>
        <span className="rounded-full bg-paper px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-soft">{meta}</span>
      </div>
      <h3 className="mt-4 px-1 font-display text-[20px] font-semibold leading-snug tracking-tight text-ink">{title}</h3>
      <p className="mt-2 px-1 pb-1 text-[15px] leading-[1.7] text-ink-muted">{description}</p>
    </article>
  );
};

/** Everything FOLK offers, as six clean cards; each shows its photo once the file is added. */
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
