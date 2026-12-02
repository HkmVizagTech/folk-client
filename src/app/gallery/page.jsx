import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Photo gallery', description: 'Photos from FOLK Vizag programs, festivals and yatras.', path: '/gallery' });

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Gallery', '/gallery'), webPageLd({ name: metadata.title, description: metadata.description, path: '/gallery', type: 'CollectionPage' })]} />
      <PublicRoute path="/gallery" />
    </>
  );
}
