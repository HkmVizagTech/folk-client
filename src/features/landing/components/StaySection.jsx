import { ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui';
import Photo from '../../../components/ui/Photo';
import { STAY_INFO, ICONS } from '../lib/content';
import { useSiteContent } from '../../../lib/siteContent';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const TONES = ['bg-blush', 'bg-sage', 'bg-sand', 'bg-blush'];

const InfoCard = ({ title, description, Icon, tone }) => (
  <article data-reveal className={`group rounded-[1.75rem] p-6 transition-transform duration-300 hover:-translate-y-1 ${tone}`}>
    <div className="flex items-start justify-between gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy">
        <Icon size={19} aria-hidden="true" />
      </span>
      <ChevronRight size={18} className="text-ink/25 transition-colors group-hover:text-navy" aria-hidden="true" />
    </div>
    <h3 className="mt-5 text-[18px] font-semibold tracking-tight text-ink">{title}</h3>
    <p className="mt-2 text-[14.5px] leading-[1.7] text-ink-muted">{description}</p>
  </article>
);

const StaySection = ({ onLoginClick }) => {
  const { data } = useSiteContent('residency');
  const cards = Array.isArray(data?.cards) && data.cards.length > 0
    ? data.cards.filter((c) => c.active !== false).map((c) => ({ ...c, Icon: ICONS[c.icon] || ICONS.pin }))
    : STAY_INFO;
  return (
  <LandingSection id="residency" tone="paper">
    <SectionHeading
      eyebrow={data?.eyebrow || 'Accommodation'}
      title={data?.headline || 'Stay close to'}
      accent={data?.headline ? (data.accent || '') : 'the practice.'}
      body={data?.body || 'Visiting for a festival, a camp or a weekend of seva? Members can request a temple stay in a couple of taps and track the approval in the app.'}
    />

    <div className="mt-12 grid gap-6 lg:grid-cols-5">
      <div data-reveal className="flex flex-col overflow-hidden rounded-[2rem] border border-line bg-white lg:col-span-2">
        <div className="relative">
          <Photo name={data?.photo ? undefined : 'residency-room'} fallback={data?.photo} alt="Residents in a simple, clean temple-stay room" position="center 40%" className="aspect-[4/3] w-full" />
          {!data?.photo && (
            <Photo name="residency-dining" alt="Residents sharing a sattvic prasadam meal" position="center 40%" className="absolute bottom-3 right-3 aspect-[4/3] w-[38%] overflow-hidden rounded-2xl border-4 border-white shadow-premium-sm" />
          )}
        </div>
        <div className="flex flex-1 flex-col p-7 sm:p-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Temple stay</p>
          <h3 className="mt-2 text-[clamp(1.4rem,2.4vw,1.8rem)] font-semibold leading-[1.2] tracking-tight text-ink">
            {data?.cardTitle || <>A simple room, <span className="text-navy">a full morning program.</span></>}
          </h3>
          <p className="mt-3 text-[15px] leading-7 text-ink-muted">
            {data?.cardBody || 'Check rooms, facilities and availability, then send your request. Approvals come straight back to your phone.'}
          </p>
          <Button size="lg" onClick={onLoginClick} className="mt-6 w-full sm:w-fit">
            {data?.ctaLabel || 'Request accommodation'} <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:col-span-3">
        {cards.map((item, i) => <InfoCard key={item.title} {...item} tone={TONES[i % TONES.length]} />)}
      </div>
    </div>
  </LandingSection>
  );
};

export default StaySection;
