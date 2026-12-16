import Photo from '../../../components/ui/Photo';
import { ArrowRight, ChevronRight, Check } from 'lucide-react';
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
          body="FOLK stands for Friends of Lord Krishna: the youth club of the Hare Krishna Movement, run in cities across India. FOLK Vizag is where students and young professionals in Visakhapatnam learn the Bhagavad-gita, chant together and serve together. Behind it sits a simple idea: spiritual life holds up when it is practised in good company."
        />
        <p data-reveal className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">
          Nobody is asked to arrive already convinced. Come to one kirtan, sit through one Gita
          session, serve one shift, and decide from there.
        </p>
        <p data-reveal className="mt-4 text-[17px] font-semibold text-navy">Realize your Self. Lead a balanced and meaningful life.</p>
        <ul data-reveal className="mt-6 space-y-2.5 text-[15.5px] text-ink-soft">
          {['A weekly class: Gita, kirtan and prasadam', 'Workshops on the mind, relationships, habits and life choices', 'A FOLK guide who knows your name'].map((t) => (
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
        <div className="relative mx-auto max-w-md lg:max-w-none">
          <Photo name="about-main" fallback="/hero.png" alt="Young devotees sitting together in the temple hall facing the altar at sunset" className="aspect-[4/5] w-full rounded-[2rem] border-[6px] border-white shadow-premium-2xl" position="center 62%" />
          <div className="absolute -bottom-4 left-4 right-4 rounded-2xl border border-line bg-white p-4 shadow-premium-xl sm:right-auto sm:max-w-[270px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Friends of Lord Krishna</p>
            <p className="mt-0.5 text-[15px] font-semibold text-ink">The youth club of the Hare Krishna Movement, Visakhapatnam</p>
          </div>
        </div>
      </div>
    </div>
  </LandingSection>
);

export default AboutSection;
