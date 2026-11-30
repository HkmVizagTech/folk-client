import PublicRoute from '../app-shell/PublicRoute';
import { buildMetadata, jsonLd, organizationLd } from '../lib/seo/site';

export const metadata = buildMetadata({ title: { absolute: 'FOLK Vizag — Friends of Lord Krishna' }, path: '/' });

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organizationLd())} />
      <PublicRoute path="/" />
    </>
  );
}
