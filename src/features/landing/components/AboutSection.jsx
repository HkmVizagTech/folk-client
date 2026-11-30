import { ArrowRight, ChevronRight, Flame, Check } from 'lucide-react';
import Photo from '../../../components/ui/Photo';
import { Button } from '../../../components/ui';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';
import SiteLink from '../../../components/site/SiteLink';

const AboutSection = ({ onLoginClick }) => (
  <LandingSection id="about" tone="sand">
    <div className="relative grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <SectionHeading
          eyebrow="About HKMV Folk"
          title="A youth club built around"
          accent="practice, not attendance."
          body="FOLK Vizag is where students and young professionals across Visakhapatnam come to build something steadier than a weekend routine. We run weekly sessions, monthly workshops, city-wide seva and yatras through the year, and behind all of it sits a simple idea: spiritual life holds up when it is practised together."
        />
        <p data-reveal className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">
          Nobody is asked to arrive already convinced. Come to one kirtan, sit through one Gita
          session, serve one shift, and decide from there.
        </p>
        <ul data-reveal className="mt-6 space-y-2.5 text-[15.5px] text-ink-soft">
          {['Weekly sessions and monthly workshops', 'City-wide seva and yatras through the year', 'A guide who knows your name'].map((t) => (
            <li key={t} className="flex items-center gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-navy"><Check size={14} aria-hidden="true" /></span>{t}</li>
          ))}
        </ul>
        <div data-reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" variant="dark" onClick={onLoginClick} className="w-full sm:w-auto">
            Become a member <ArrowRight size={17} aria-hidden="true" />
          </Button>
          <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto">
            <SiteLink href="/programs">Browse programs <ChevronRight size={17} aria-hidden="true" /></SiteLink>
          </Button>
        </div>
      </div>

      <div data-reveal className="lg:col-span-5">
        <div className="relative mx-auto max-w-md pb-10 lg:max-w-none">
          <div className="relative overflow-hidden rounded-[2rem] shadow-premium-2xl ring-4 ring-white">
            <Photo name="about-main" fallback="/hero.png" alt="Young members together at the temple" className="aspect-[4/5] w-full" position="75% 60%" />
          </div>
          <div className="absolute -bottom-0 left-4 right-4 flex items-center gap-4 rounded-2xl border border-white bg-white p-4 shadow-premium-xl sm:left-0 sm:right-auto sm:pr-8">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sand text-navy">
              <Flame size={21} aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-[11px] font-semibold uppercase tracking-label text-ink-muted">Since 2016</span>
              <span className="block text-[15px] font-semibold text-ink">One temple, a few thousand friendships</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </LandingSection>
);

export default AboutSection;
