import { useUpcomingEvents } from '../../landing/hooks/useUpcomingEvents';
import EventsSection from '../../landing/components/EventsSection';
import FestivalSeason from '../../landing/components/devotional/FestivalSeason';
import JoinCta from '../../landing/components/JoinCta';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'events',
  kicker: 'Events',
  title: 'Join us in person',
  description: 'Find a date, book your place and bring a friend.',
};

const EventsPage = ({ onLoginClick }) => {
  const { events, loading } = useUpcomingEvents();
  return (
    <PublicPage banner={banner} revealDeps={[loading, events.length]}>
      <EventsSection events={events} loading={loading} onLoginClick={onLoginClick} limit={60} />
      <FestivalSeason standalone />
      <JoinCta onLoginClick={onLoginClick} />
    </PublicPage>
  );
};

export default EventsPage;
