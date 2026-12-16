import { Briefcase, Users, Wrench, Sparkles, Sunrise, Soup } from 'lucide-react';
import { photoUrl } from '../../../lib/media';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const POINTS = [
  { Icon: Soup, tone: 'bg-sage', title: 'Nutritious meals', body: 'Carefully selected vegetarian cuisine that blends taste and health.' },
  { Icon: Briefcase, tone: 'bg-navy-100', title: 'Close to work', body: 'Stay near your workplace or college and cut down travel time and traffic.' },
  { Icon: Users, tone: 'bg-blush', title: 'Progressive association', body: 'You become who you spend time with. Choose an association that lifts you.' },
  { Icon: Wrench, tone: 'bg-sand', title: 'Looked after for you', body: 'You pay the rent, leave the rest to us. A maintenance team keeps the home running.' },
  { Icon: Sparkles, tone: 'bg-navy-100', title: 'Life = lifestyle', body: 'Clean, peaceful surroundings shape a clean, peaceful mind.' },
  { Icon: Sunrise, tone: 'bg-sage', title: 'Sanctified mornings', body: 'Wake up to the sound of sacred instruments, a calm start to every day.' },
];

/** Why-stay cards: generic residency benefits, no location-specific claims. */
const WhyResidency = () => (
  <LandingSection id="why-stay" tone="paper">
    <SectionHeading
      eyebrow="Why stay with us"
      title="Live close to your Self,"
      accent="close to your heart."
      body="A residency is a sacred atmosphere to live in, with gentle company and a simple routine."
    />
    <div className="relative mt-10 overflow-hidden rounded-[2rem]">
      <img src={photoUrl('residency-morning')} alt="Residents greeting the morning with conch and kartals" loading="lazy" className="aspect-[3/2] w-full object-cover object-[70%_40%] sm:aspect-[16/7]" onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }} />
      <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3.5 py-1.5 text-[12px] font-semibold text-ink">Sanctified mornings</span>
    </div>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {POINTS.map(({ Icon, tone, title, body }) => (
        <div key={title} className={`rounded-[2rem] p-7 ${tone}`}>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-saffron-dark"><Icon className="h-5 w-5" aria-hidden="true" /></span>
          <h3 className="mt-5 text-[19px] font-semibold text-ink">{title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{body}</p>
        </div>
      ))}
    </div>
  </LandingSection>
);

export default WhyResidency;
