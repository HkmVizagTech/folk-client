import { Sprout, CalendarCheck, Flame, HandHeart, Home } from 'lucide-react';
import { STAGES, ROUNDS_TARGET } from '../../../../content/journey';
import LandingSection from '../LandingSection';
import SectionHeading from '../SectionHeading';

const ICONS = [Sprout, CalendarCheck, Flame, HandHeart, Home];
const NOTES = {
  practising: 'Begins a daily japa habit',
  committed: `${ROUNDS_TARGET} rounds a day`,
};

/** The devotee's path through FOLK, from a first visit to living at the residency. */
const JourneyPath = () => (
  <LandingSection id="journey" tone="paper">
    <SectionHeading
      eyebrow="Your path"
      title="From a first visit to"
      accent="a life of devotion."
      body="Nobody is rushed. Each step has a guide beside you and a daily practice that grows at your pace."
    />
    <ol className="relative mt-14 grid gap-8 md:grid-cols-5 md:gap-4">
      <span className="pointer-events-none absolute left-[10%] right-[10%] top-8 hidden h-px bg-gradient-to-r from-transparent via-saffron/40 to-transparent md:block" aria-hidden="true" />
      {STAGES.map((s, i) => {
        const Icon = ICONS[i];
        return (
          <li key={s.id} data-reveal className="relative flex gap-4 md:flex-col md:items-center md:gap-0 md:text-center">
            <span className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card">
              <Icon size={24} aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white">{i + 1}</span>
            </span>
            <div className="md:mt-5">
              <h3 className="text-[18px] font-semibold tracking-tight text-ink">{s.label}</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{s.desc}</p>
              {NOTES[s.id] && (
                <span className="mt-3 inline-block rounded-full bg-saffron-50 px-3 py-1 text-[12px] font-semibold text-saffron-dark">{NOTES[s.id]}</span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  </LandingSection>
);

export default JourneyPath;
