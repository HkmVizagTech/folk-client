import ResidenciesList from '../../landing/components/ResidenciesList';
import WhyResidency from '../../landing/components/WhyResidency';
import StaySection from '../../landing/components/StaySection';
import DevotionBand from '../../landing/components/devotional/DevotionBand';
import JoinCta from '../../landing/components/JoinCta';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'residency',
  kicker: 'Accommodation',
  title: 'Residency',
  description: 'A place to stay near the temple, when you need one.',
};

const ResidencyPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <ResidenciesList />
    <WhyResidency />
    <StaySection onLoginClick={onLoginClick} />
    <DevotionBand />
    <JoinCta onLoginClick={onLoginClick} />
  </PublicPage>
);

export default ResidencyPage;
