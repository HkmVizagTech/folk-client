import PublicRoute from '../../app-shell/PublicRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Contact', description: 'Get in touch with FOLK Vizag: phone, WhatsApp, email and directions to the Hare Krishna Vaikuntham Cultural Centre.', path: '/contact' });

export default function Page() {
  return <PublicRoute path="/contact" />;
}
