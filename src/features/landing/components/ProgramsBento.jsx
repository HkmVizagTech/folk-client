import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
import { photoUrl } from '../../../lib/media';
import { PROGRAMS, ICONS } from '../lib/content';
import { useSiteContent } from '../../../lib/siteContent';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const PHOTOS = ['program-sessions', 'program-workshops', 'program-youth', '', 'program-festivals', 'program-seva'];
const TINTS = ['bg-saffron-50 text-saffron-dark', 'bg-sand text-navy', 'bg-sage text-leaf-dark', 'bg-blush text-coral-dark', 'bg-saffron-50 text-saffron-dark', 'bg-sand text-navy'];

/** A program photo when the file exists in the media bucket; renders nothing otherwise, so a card never shows an empty frame. */
const CardPhoto = ({ name, src }) => {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <img
      src={src || photoUrl(name)}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setOk(false)}
      className="mb-5 aspect-[5/4] w-full rounded-3xl object-cover transition-transform duration-500 group-hover:scale-[1.02]"
    />
  );
};

const Card = ({ program, index }) => {
  const { title, meta, description } = program;
  const Icon = program.Icon || ICONS[program.icon] || ICONS.sparkles;
  return (
    <article data-reveal className="group flex flex-col rounded-[2rem] border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-premium-xl sm:p-5">
      <CardPhoto name={PHOTOS[index]} src={program.image} />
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
const ProgramsBento = () => {
  const { data } = useSiteContent('programs');
  const edited = Array.isArray(data?.items) && data.items.length > 0;
  const programs = edited ? data.items.filter((p) => p.active !== false) : PROGRAMS;
  return (
  <LandingSection id="programs" tone="sand">
    <SectionHeading
      eyebrow="Programs"
      title={data?.headline || 'Something for every'}
      accent={data?.headline ? (data.accent || '') : 'week of the year.'}
      body={data?.body || 'From a weekly class to a pilgrimage, there is always a way in, and always someone to go with.'}
      action={(
        <SiteLink href="/programs" className="group inline-flex h-12 w-fit items-center gap-2 rounded-full border border-ink/15 bg-white pl-6 pr-4 text-[14px] font-semibold text-ink transition-colors hover:border-navy hover:bg-navy hover:text-white">
          All programs <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" aria-hidden="true" />
        </SiteLink>
      )}
    />
    <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-5 [&>*]:mb-4 lg:[&>*]:mb-5 [&>*]:break-inside-avoid">
      {programs.map((p, i) => <Card key={p.title + i} program={p} index={i} />)}
    </div>
  </LandingSection>
  );
};

export default ProgramsBento;
