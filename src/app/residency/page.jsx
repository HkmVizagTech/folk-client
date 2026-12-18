import PublicRoute from '../../app-shell/PublicRoute';
import JsonLd from '../../components/seo/JsonLd';
import { breadcrumbLd, buildMetadata, faqLd, fetchResidencies, residenciesLd, webPageLd } from '../../lib/seo/site';

export const revalidate = 600;

const TITLE = 'Hostel & Residency in Visakhapatnam (Vizag) for Students and Working Youth';
const DESCRIPTION = 'Looking for a hostel or residency in Vizag? FOLK Vizag, the youth club of the Hare Krishna Movement, offers clean, pure vegetarian (sattvic), devotional temple residencies for students and working youth in Visakhapatnam. Request your stay online.';

export const metadata = {
  ...buildMetadata({ title: TITLE, description: DESCRIPTION, path: '/residency' }),
  keywords: ['hostel in Visakhapatnam', 'hostel in Vizag', 'residency in Vizag', 'student hostel Vizag', 'working youth hostel Visakhapatnam', 'vegetarian hostel Vizag', 'ISKCON temple stay Visakhapatnam', 'Hare Krishna residency Vizag', 'FOLK residency', 'PG in Vizag', 'accommodation near Gambhiram Visakhapatnam', 'satvik hostel Vizag', 'sattvic hostel Visakhapatnam', 'pure veg hostel Vizag', 'veg hostel Visakhapatnam', 'hostel with sattvic food Vizag', 'boys hostel Vizag vegetarian', 'FOLK hostel Vizag'],
};

export default async function Page() {
  const residencies = await fetchResidencies();
  return (
    <>
      <JsonLd data={[breadcrumbLd('Residency', '/residency'), webPageLd({ name: TITLE, description: DESCRIPTION, path: '/residency' }), residenciesLd(residencies), faqLd()]} />
      <PublicRoute path="/residency" />
    </>
  );
}
