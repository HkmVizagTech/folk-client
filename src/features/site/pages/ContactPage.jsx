import ContactDesk from '../components/ContactDesk';
import ContactSection from '../../landing/components/ContactSection';
import DevotionBand from '../../landing/components/devotional/DevotionBand';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'contact',
  kicker: 'Get in touch',
  title: 'Contact us',
  description: 'Call, WhatsApp, write to us or drop by. A real person replies.',
};

const ContactPage = ({ onLoginClick }) => (
  <PublicPage banner={banner}>
    <ContactDesk />
    <ContactSection onLoginClick={onLoginClick} stepsOnly />
    <DevotionBand />
  </PublicPage>
);

export default ContactPage;
