import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui';
import { JOIN_PERKS, JOIN_STEPS } from '../lib/content';
import LandingSection from './LandingSection';
import SiteLink from '../../../components/site/SiteLink';

const JoinCta = ({ onLoginClick }) => (
  <LandingSection id="join" containerClassName="max-w-7xl">
    <div data-reveal className="panel-soft relative overflow-hidden rounded-3xl border border-line p-6 text-ink sm:p-10 lg:rounded-3xl lg:p-16">
      <div className="relative grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-saffron/20 bg-white px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-saffron-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden="true" /> Be part of the community
          </p>
          <h2 className="mt-6 font-display text-[clamp(2.4rem,5.4vw,4.4rem)] font-semibold leading-[1] tracking-tight">
            Your circle in Vizag is <span className="text-navy">waiting.</span>
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-muted">
            Create your membership in a minute. Book your first event, log your first round and meet the rest of the club.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" variant="dark" onClick={onLoginClick} className="w-full sm:w-auto">Join the club <ArrowRight size={18} aria-hidden="true" /></Button>
            <Button asChild size="lg" variant="ghost" className="w-full border border-ink/15 text-ink hover:bg-ink hover:text-white sm:w-auto">
              <SiteLink href="/events">Explore events <ChevronRight size={18} aria-hidden="true" /></SiteLink>
            </Button>
          </div>
          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5">
            {JOIN_PERKS.map((p) => (
              <li key={p} className="flex items-center gap-2 text-[14px] font-semibold text-ink-soft">
                <CheckCircle2 size={16} className="text-saffron" aria-hidden="true" /> {p}
              </li>
            ))}
          </ul>
        </div>

        <ol className="grid gap-3">
          {JOIN_STEPS.map((s) => (
            <li key={s.step} className="flex gap-5 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
              <span className="font-display text-[34px] font-semibold leading-none text-saffron">{s.step}</span>
              <span>
                <span className="block text-[18px] font-semibold">{s.title}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-ink-muted">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </LandingSection>
);

export default JoinCta;
