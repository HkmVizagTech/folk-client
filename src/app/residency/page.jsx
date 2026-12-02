import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Temple residency for students & youth in Vizag', description: 'Comfortable, disciplined residency for students and working youth at the Hare Krishna Movement, Visakhapatnam.', path: '/residency' });

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Residency', '/residency'), webPageLd({ name: metadata.title, description: metadata.description, path: '/residency' })]} />
      <PublicRoute path="/residency" />
    </>
  );
}
