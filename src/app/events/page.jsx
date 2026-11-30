import PublicRoute from '../../app-shell/PublicRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Events', description: 'Upcoming FOLK Vizag events, festivals and gatherings in Visakhapatnam.', path: '/events' });

export default function Page() {
  return <PublicRoute path="/events" />;
}
