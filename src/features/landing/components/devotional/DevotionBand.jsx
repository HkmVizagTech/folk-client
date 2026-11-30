import LandingSection from '../LandingSection';
import DarshanCard from './DarshanCard';
import VerseFeature from './VerseFeature';

/** Today at the temple: the day's Bhagavad-gita verse beside live darshan hours. */
const DevotionBand = () => (
  <LandingSection id="today" tone="white">
    <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
      <div data-reveal className="flex"><VerseFeature className="w-full" /></div>
      <div data-reveal className="flex"><DarshanCard className="w-full" /></div>
    </div>
  </LandingSection>
);

export default DevotionBand;
