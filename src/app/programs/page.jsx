import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Youth programs, sadhana & seva in Visakhapatnam', description: 'Weekly programs, sadhana, seva and workshops for youth at FOLK Vizag, Hare Krishna Movement Visakhapatnam.', path: '/programs' });

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Programs', '/programs'), webPageLd({ name: metadata.title, description: metadata.description, path: '/programs', type: 'CollectionPage' })]} />
      <PublicRoute path="/programs" />
    </>
  );
}
