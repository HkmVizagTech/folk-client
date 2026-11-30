import { ArrowUpRight } from 'lucide-react';
import Photo from '../../../components/ui/Photo';
import SiteLink from '../../../components/site/SiteLink';
import { PROGRAMS } from '../lib/content';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const PHOTOS = ['program-youth', 'program-sessions', 'program-workshops', 'program-festivals', 'program-seva', 'program-yatras'];
const TONES = ['bg-blush', 'bg-sage', 'bg-sand', 'bg-sage', 'bg-sand', 'bg-blush'];
// Icon chip colours, cycled so the grid reads as a family rather than one note.
const CHIPS = ['text-coral-dark', 'text-leaf-dark', 'text-saffron-dark', 'text-leaf-dark', 'text-navy', 'text-coral-dark'];

const Card = ({ program, photo, tone, chip }) => {
  const { title, meta, description, Icon } = program;
  return (
    <article data-reveal className={`group flex flex-col rounded-[2rem] p-3 transition-transform duration-300 hover:-translate-y-1 ${tone}`}>
      <Photo
        name={photo}
        alt=""
        className="aspect-[5/4] w-full rounded-2xl"
        imgClassName="transition-transform duration-700 group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${chip}`}><Icon size={17} aria-hidden="true" /></span>
          <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{meta}</span>
        </div>
        <h3 className="mt-4 text-[20px] font-semibold leading-snug tracking-tight text-ink">{title}</h3>
        <p className="mt-2 text-[14.5px] leading-[1.7] text-ink-muted">{description}</p>
      </div>
    </article>
  );
};

/** Everything FOLK offers: arched photographs on soft coloured cards. */
const ProgramsBento = () => (
  <LandingSection id="programs" tone="paper">
    <SectionHeading
      eyebrow="Programs"
      title="Something for every"
      accent="week of the year."
      body="From a Sunday kirtan to a six-day yatra, there is always a way in, and always someone to go with."
      action={(
        <SiteLink href="/programs" className="group inline-flex h-12 w-fit items-center gap-2 rounded-full border border-ink/15 bg-white pl-6 pr-4 text-[14px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white">
          All programs <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" aria-hidden="true" />
        </SiteLink>
      )}
    />
    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {PROGRAMS.map((p, i) => <Card key={p.title} program={p} photo={PHOTOS[i]} tone={TONES[i]} chip={CHIPS[i]} />)}
    </div>
  </LandingSection>
);

export default ProgramsBento;
