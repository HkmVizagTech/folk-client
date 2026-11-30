import AppRoute from '../../app-shell/AppRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({
  title: 'Yatras & trips',
  description: 'Pilgrimages, weekend yatras and heritage trails with the FOLK Vizag crew. Pick a journey and reserve your seat.',
  path: '/trips',
});

export default function TripsRoute() {
  return <AppRoute />;
}
