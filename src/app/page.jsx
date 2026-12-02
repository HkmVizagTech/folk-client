import PublicRoute from '../app-shell/PublicRoute';
import JsonLd from '../components/seo/JsonLd';
import { buildMetadata, organizationLd, websiteLd } from '../lib/seo/site';

export const metadata = buildMetadata({ title: { absolute: 'FOLK Vizag — Hare Krishna Youth Club in Visakhapatnam' }, description: 'FOLK Vizag is the youth club of the Hare Krishna Movement, Visakhapatnam. Weekly sessions, daily sadhana, seva, festivals and pilgrimage yatras for students and young professionals.', path: '/' });

export default function Home() {
  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd()]} />
      <PublicRoute path="/" />
    </>
  );
}
