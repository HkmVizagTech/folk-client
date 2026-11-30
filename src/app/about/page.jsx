import PublicRoute from '../../app-shell/PublicRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'About us', description: 'FOLK Vizag is the youth club of the Hare Krishna Movement, Visakhapatnam: students and young professionals practising together.', path: '/about' });

export default function Page() {
  return <PublicRoute path="/about" />;
}
