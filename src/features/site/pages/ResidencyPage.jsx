import StaySection from '../../landing/components/StaySection';
import DevotionBand from '../../landing/components/devotional/DevotionBand';
import JoinCta from '../../landing/components/JoinCta';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'residency',
  kicker: 'Accommodation',
  title: 'Residency',
  description: 'Visiting for a festival, a camp or a weekend of seva? Request a temple stay in a couple of taps.',
};

const ResidencyPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <StaySection onLoginClick={onLoginClick} />
    <DevotionBand />
    <JoinCta onLoginClick={onLoginClick} />
  </PublicPage>
);

export default ResidencyPage;
