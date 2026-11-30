import { OBSERVANCES } from '../../../calendar/lib/observances';
import LandingSection from '../LandingSection';
import SectionHeading from '../SectionHeading';
import SectionLink from '../SectionLink';

/** The Vaishnava festival year as a plain editorial list (dates follow the lunar calendar, so none are fixed here). */
const FestivalSeason = ({ standalone = false }) => (
  <LandingSection id="festivals" tone="blush">
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4">
        <SectionHeading
          eyebrow="Festival year"
          title="Seven reasons to"
          accent="celebrate."
          body="The Vaishnava calendar follows the moon, so dates move each year. FOLK Vizag announces every festival as an event."
          action={!standalone && <SectionLink href="/events">See upcoming events</SectionLink>}
          className="lg:flex-col lg:items-start"
        />
      </div>
      <ol className="lg:col-span-8">
        {OBSERVANCES.map(([name, desc], i) => (
          <li key={name} data-reveal className="group grid grid-cols-[3rem_1fr] items-baseline gap-4 border-t border-ink/10 py-6 first:border-t-0 first:pt-0 sm:grid-cols-[4rem_14rem_1fr] sm:gap-6">
            <span className="text-[13px] font-semibold tabular-nums text-saffron-dark">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="text-[clamp(1.25rem,2vw,1.6rem)] font-semibold tracking-tight text-ink transition-colors group-hover:text-navy">{name}</h3>
            <p className="col-start-2 text-[15px] leading-relaxed text-ink-muted sm:col-start-3">{desc}</p>
          </li>
        ))}
      </ol>
    </div>
  </LandingSection>
);

export default FestivalSeason;
