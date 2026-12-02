import ContactSection from '../../landing/components/ContactSection';
import DevotionBand from '../../landing/components/devotional/DevotionBand';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'contact',
  kicker: 'Get in touch',
  title: 'Contact us',
  description: 'Call, message or drop by.',
};

const ContactPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <ContactSection onLoginClick={onLoginClick} />
    <DevotionBand />
  </PublicPage>
);

export default ContactPage;
