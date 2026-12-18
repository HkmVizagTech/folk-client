import { notFound } from 'next/navigation';
import AppRoute from '../../../app-shell/AppRoute';
import { SITE } from '../../../content/site';
import JsonLd from '../../../components/seo/JsonLd';
import CrawlFallback from '../../../components/seo/CrawlFallback';
import { SITE_URL, buildMetadata, fetchTrips, jsonLd } from '../../../lib/seo/site';

export const revalidate = 300;

const getTrip = async (slug) => (await fetchTrips([{ field: 'slug', op: '==', value: slug }]))[0] || null;
const iso = (v) => (v ? new Date(String(v)).toISOString() : undefined);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const trip = await getTrip(slug);
  if (!trip) return { title: 'Yatra', robots: { index: false } };
  const description = trip.subtitle || (trip.description || '').slice(0, 160) || `A FOLK Vizag yatra to ${trip.location || 'a holy place'}.`;
  return buildMetadata({ title: trip.title, description, path: `/trip/${slug}`, image: trip.coverImage || '/og_image.png' });
}

export default async function TripRoute({ params }) {
  const { slug } = await params;
  const trip = await getTrip(slug);
  if (!trip && process.env.NEXT_PUBLIC_STRICT_TRIP_404 === '1') notFound();

  const ld = trip && {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: trip.title,
    description: trip.description || trip.subtitle,
    startDate: iso(trip.startDate),
    endDate: iso(trip.endDate),
    image: trip.coverImage ? [trip.coverImage] : undefined,
    eventStatus: trip.status === 'cancelled' ? 'https://schema.org/EventCancelled' : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: trip.location || trip.meetingPoint || 'Visakhapatnam', address: trip.location || SITE.contact.address },
    organizer: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
    offers: trip.price != null ? { '@type': 'Offer', price: trip.price, priceCurrency: 'INR', url: `${SITE_URL}/trip/${slug}`, availability: trip.registrationOpen === false ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock' } : undefined,
  };

  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />}
      {trip && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: 'Yatras', item: `${SITE_URL}/trips` }, { '@type': 'ListItem', position: 3, name: trip.title, item: `${SITE_URL}/trip/${slug}` }] }} />}
      <AppRoute fallback={trip ? <CrawlFallback kicker="Yatra" title={trip.title} intro={trip.subtitle || (trip.description || '').slice(0, 400)}
        facts={[['Dates', [trip.startDate, trip.endDate].filter(Boolean).map((d) => new Date(String(d)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })).join(' to ')], ['Where', trip.location], ['From', trip.price != null ? `₹${Number(trip.price).toLocaleString('en-IN')} per person` : '']].filter(([, v]) => v)} /> : null} />
    </>
  );
}
