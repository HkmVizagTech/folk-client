import ProgramsBento from '../../landing/components/ProgramsBento';
import WeeklyRhythm from '../../landing/components/WeeklyRhythm';
import FestivalSeason from '../../landing/components/devotional/FestivalSeason';
import AppSection from '../../landing/components/AppSection';
import JoinCta from '../../landing/components/JoinCta';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'programs',
  kicker: 'Programs & activities',
  title: 'Programs',
  description: 'Six tracks, one calendar. Start with a session or a festival and move freely between them.',
};

const ProgramsPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <ProgramsBento />
    <WeeklyRhythm />
    <FestivalSeason />
    <AppSection onLoginClick={onLoginClick} />
    <JoinCta onLoginClick={onLoginClick} />
  </PublicPage>
);

export default ProgramsPage;
