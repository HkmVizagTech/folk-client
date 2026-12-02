import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Contact and directions', description: 'Get in touch with FOLK Vizag: phone, WhatsApp, email and directions to the Hare Krishna Vaikuntham Cultural Centre.', path: '/contact' });

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Contact', '/contact'), webPageLd({ name: metadata.title, description: metadata.description, path: '/contact', type: 'ContactPage' })]} />
      <PublicRoute path="/contact" />
    </>
  );
}
