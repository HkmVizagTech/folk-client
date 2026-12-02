import AppRoute from '../../app-shell/AppRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({
  title: 'Pilgrimage yatras from Visakhapatnam',
  description: 'Pilgrimages, weekend yatras and heritage trails with the FOLK Vizag crew. Pick a journey and reserve your seat.',
  path: '/trips',
});

export default function TripsRoute() {
  return (
    <>
      <JsonLd data={[breadcrumbLd('Yatras', '/trips'), webPageLd({ name: metadata.title, description: metadata.description, path: '/trips', type: 'CollectionPage' })]} />
      <AppRoute />
    </>
  );
}
