import PublicRoute from '../../app-shell/PublicRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Gallery', description: 'Photos from FOLK Vizag programs, festivals and yatras.', path: '/gallery' });

export default function Page() {
  return <PublicRoute path="/gallery" />;
}
