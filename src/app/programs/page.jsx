import PublicRoute from '../../app-shell/PublicRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Programs', description: 'Weekly programs, sadhana, seva and workshops for youth at FOLK Vizag, Hare Krishna Movement Visakhapatnam.', path: '/programs' });

export default function Page() {
  return <PublicRoute path="/programs" />;
}
