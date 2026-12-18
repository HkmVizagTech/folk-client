import AppRoute from '../../app-shell/AppRoute';
import JsonLd from '../../components/seo/JsonLd';
import CrawlFallback from '../../components/seo/CrawlFallback';
import { breadcrumbLd, webPageLd, buildMetadata, fetchTrips } from '../../lib/seo/site';

export const revalidate = 300;

const day = (v) => { const d = v ? new Date(String(v)) : null; return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : ''; };

export const metadata = buildMetadata({
  title: 'Pilgrimage yatras from Visakhapatnam',
  description: 'Pilgrimages, weekend yatras and heritage trails with the FOLK Vizag crew. Pick a journey and reserve your seat.',
  path: '/trips',
});

export default async function TripsRoute() {
  const trips = (await fetchTrips()).filter((t) => t.slug && t.status !== 'draft' && t.status !== 'cancelled');
  const items = trips.map((t) => ({ href: `/trip/${t.slug}`, title: t.title, meta: [day(t.startDate) && `${day(t.startDate)}${t.endDate && day(t.endDate) !== day(t.startDate) ? ` to ${day(t.endDate)}` : ''}`, t.location].filter(Boolean).join(' · ') }));
  return (
    <>
      <JsonLd data={[breadcrumbLd('Yatras', '/trips'), webPageLd({ name: metadata.title, description: metadata.description, path: '/trips', type: 'CollectionPage' })]} />
      <AppRoute fallback={<CrawlFallback kicker="Yatras" title="Pilgrimage yatras from Visakhapatnam" intro="Pilgrimages, weekend yatras and heritage trails with the FOLK Vizag crew, the youth club of the Hare Krishna Movement, Visakhapatnam. Pick a journey and reserve your seat." items={items} />} />
    </>
  );
}
