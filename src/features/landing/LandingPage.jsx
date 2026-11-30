import { useScrollReveal } from './hooks/useLandingMotion';
import { useUpcomingEvents } from './hooks/useUpcomingEvents';
import Hero from './components/Hero';
import AboutSection from './components/AboutSection';
import PosterHero from './components/PosterHero';
import ProgramsBento from './components/ProgramsBento';
import MahaMantraBand from './components/devotional/MahaMantraBand';
import DevotionBand from './components/devotional/DevotionBand';
import JourneyPath from './components/devotional/JourneyPath';
import FestivalSeason from './components/devotional/FestivalSeason';
import EventsSection from './components/EventsSection';
import VoicesSection from './components/VoicesSection';
import JoinCta from './components/JoinCta';

/** Home: the short tour. Each topic has its own page, reachable from the header. */
const LandingPage = ({ onLoginClick }) => {
  const { events, loading } = useUpcomingEvents();
  const ref = useScrollReveal([loading, events.length]);

  return (
    <div ref={ref}>
      <Hero onLoginClick={onLoginClick} />
      <MahaMantraBand />
      <AboutSection onLoginClick={onLoginClick} />
      <ProgramsBento />
      <DevotionBand />
      <JourneyPath />
      <PosterHero onLoginClick={onLoginClick} />
      <FestivalSeason />
      <EventsSection events={events} loading={loading} onLoginClick={onLoginClick} />
      <VoicesSection />
      <JoinCta onLoginClick={onLoginClick} />
    </div>
  );
};

export default LandingPage;
