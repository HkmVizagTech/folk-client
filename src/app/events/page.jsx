import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, webPageLd, fetchEvents, eventsLd } from '../../lib/seo/site';
import { buildMetadata } from '../../lib/seo/site';

export const revalidate = 300;

export const metadata = buildMetadata({ title: 'Events & festivals in Visakhapatnam', description: 'Upcoming FOLK Vizag events, festivals and gatherings in Visakhapatnam.', path: '/events' });

export default async function Page() {
  const events = await fetchEvents();
  return (
    <>
      <JsonLd data={[breadcrumbLd('Events', '/events'), webPageLd({ name: metadata.title, description: metadata.description, path: '/events', type: 'CollectionPage' }), eventsLd(events)]} />
      <PublicRoute path="/events" />
    </>
  );
}
