import ResidenciesList from '../../landing/components/ResidenciesList';
import WhyResidency from '../../landing/components/WhyResidency';
import StaySection from '../../landing/components/StaySection';
import DevotionBand from '../../landing/components/devotional/DevotionBand';
import JoinCta from '../../landing/components/JoinCta';
import ResidencyFaq from './ResidencyFaq';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'residency',
  kicker: 'Accommodation',
  title: 'Hostel & residency in Vizag',
  description: 'A clean, vegetarian, devotional place to stay in Visakhapatnam for students and working youth.',
};

const ResidencyPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <ResidenciesList />
    <WhyResidency />
    <StaySection onLoginClick={onLoginClick} />
    <ResidencyFaq />
    <DevotionBand />
    <JoinCta onLoginClick={onLoginClick} />
  </PublicPage>
);

export default ResidencyPage;
