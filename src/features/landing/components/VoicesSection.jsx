import { Quote } from 'lucide-react';
import SpotlightCard from '../../../components/motion/SpotlightCard';
import { VOICES } from '../lib/content';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const initials = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const Voice = ({ quote, role, detail }) => (
  <SpotlightCard data-reveal className="rounded-2xl border border-line bg-white">
    <figure className="flex h-full flex-col p-7 sm:p-8">
      <Quote size={34} className="text-saffron/30" aria-hidden="true" />
      <blockquote className="mt-4 flex-1 text-[16.5px] leading-[1.75] text-ink-soft">{quote}</blockquote>
      <figcaption className="mt-7 flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-bold text-navy">{initials(role)}</span>
        <span className="min-w-0 leading-tight">
          <span className="block text-[15px] font-bold text-ink">{role}</span>
          <span className="block text-[13px] text-ink-muted">{detail}</span>
        </span>
      </figcaption>
    </figure>
  </SpotlightCard>
);

const VoicesSection = () => (
  <LandingSection id="testimonials" tone="sage">
    <SectionHeading
      align="center"
      eyebrow="The FOLK way"
      title="Three simple things"
      accent="we do together."
      body="Everything at FOLK comes back to hearing, chanting and serving, in the company of friends."
    />
    <div className="mt-12 grid gap-4 sm:gap-5 md:grid-cols-3">
      {VOICES.map((v) => <Voice key={v.role} {...v} />)}
    </div>
  </LandingSection>
);

export default VoicesSection;
