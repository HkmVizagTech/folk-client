import PublicRoute from '../../app-shell/PublicRoute';
import { buildMetadata } from '../../lib/seo/site';

export const metadata = buildMetadata({ title: 'Residency', description: 'Comfortable, disciplined residency for students and working youth at the Hare Krishna Movement, Visakhapatnam.', path: '/residency' });

export default function Page() {
  return <PublicRoute path="/residency" />;
}
