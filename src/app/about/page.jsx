import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'About us: a Hare Krishna youth club in Vizag', description: 'FOLK Vizag is the youth club of the Hare Krishna Movement, Visakhapatnam: students and young professionals practising together.', path: '/about' });

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbLd('About us', '/about'), webPageLd({ name: metadata.title, description: metadata.description, path: '/about', type: 'AboutPage' })]} />
      <PublicRoute path="/about" />
    </>
  );
}
