import AboutSection from '../../landing/components/AboutSection';
import PillarsSection from '../../landing/components/PillarsSection';
import VoicesSection from '../../landing/components/VoicesSection';
import MahaMantraBand from '../../landing/components/devotional/MahaMantraBand';
import JourneyPath from '../../landing/components/devotional/JourneyPath';
import JoinCta from '../../landing/components/JoinCta';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'about',
  kicker: 'Who we are',
  title: 'About us',
  description: 'The youth club of the Hare Krishna Movement, Visakhapatnam: students and young professionals practising together.',
};

const AboutPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <AboutSection onLoginClick={onLoginClick} />
    <MahaMantraBand />
    <JourneyPath />
    <PillarsSection onLoginClick={onLoginClick} />
    <VoicesSection />
    <JoinCta onLoginClick={onLoginClick} />
  </PublicPage>
);

export default AboutPage;
