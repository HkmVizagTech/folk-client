import { SITE } from '../../content/site';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://folkvizag.org').replace(/\/+$/, '');
export const BACKEND = (process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL
  || 'https://folk-server-main-production.up.railway.app').replace(/\/+$/, '');

export const DEFAULT_DESCRIPTION =
  'The youth club of the Hare Krishna Movement, Visakhapatnam: events, sadhana, seva and yatras.';

/** Page metadata with canonical URL, Open Graph and Twitter card filled in. */
export const buildMetadata = ({ title, description = DEFAULT_DESCRIPTION, path = '/', image = '/og_image.png', noindex = false }) => ({
  title,
  description,
  alternates: { canonical: path },
  robots: noindex ? { index: false, follow: false } : undefined,
  openGraph: {
    type: 'website', url: path, siteName: SITE.name, title: title || SITE.name, description,
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: title || SITE.name, description, images: [image] },
});

/** Public, cached read of the `trips` collection through the FOLK server's RPC. */
export const fetchTrips = async (filters = []) => {
  try {
    const res = await fetch(`${BACKEND}/dbQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: { collection: 'trips', filters, orders: [], limit: null } }),
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const body = await res.json();
    return (body.result?.docs || []).map((d) => ({ id: d.id, ...d.data }));
  } catch {
    return [];
  }
};

export const jsonLd = (data) => ({ __html: JSON.stringify(data).replace(/</g, '\u003c') });

const ORG_ID = `${SITE_URL}/#organization`;

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: `${SITE.name} — ${SITE.fullName}`,
  alternateName: [SITE.name, 'FOLK Visakhapatnam', 'Friends of Lord Krishna Vizag'],
  description: DEFAULT_DESCRIPTION,
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/folk_logo_blue.png` },
  image: `${SITE_URL}/og_image.png`,
  foundingDate: '2016',
  slogan: 'Find your circle, grow in practice.',
  knowsAbout: ['Bhagavad Gita', 'Kirtan', 'Meditation', 'Youth development', 'Seva', 'Pilgrimage'],
  areaServed: { '@type': 'City', name: 'Visakhapatnam' },
  parentOrganization: { '@type': 'Organization', name: SITE.parent, url: SITE.parentUrl },
  email: SITE.contact.email,
  telephone: SITE.contact.phone,
  address: { '@type': 'PostalAddress', streetAddress: SITE.contact.address, addressLocality: 'Visakhapatnam', addressRegion: 'Andhra Pradesh', postalCode: '531163', addressCountry: 'IN' },
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: SITE.contact.phone, email: SITE.contact.email, areaServed: 'IN', availableLanguage: ['English', 'Telugu', 'Hindi'] }],
  sameAs: Object.values(SITE.social),
});

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE.name,
  inLanguage: 'en-IN',
  publisher: { '@id': ORG_ID },
});

/** Breadcrumb trail for an inner page: Home > Page. */
export const breadcrumbLd = (name, path) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

export const webPageLd = ({ name, description, path, type = 'WebPage' }) => ({
  '@context': 'https://schema.org',
  '@type': type,
  '@id': `${SITE_URL}${path}#webpage`,
  url: `${SITE_URL}${path}`,
  name,
  description,
  inLanguage: 'en-IN',
  isPartOf: { '@id': `${SITE_URL}/#website` },
  about: { '@id': ORG_ID },
});

/** Public, cached read of the `events` collection (the server only returns events everyone may see). */
export const fetchEvents = async () => {
  try {
    const res = await fetch(`${BACKEND}/dbQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: { collection: 'events', filters: [], orders: [], limit: null } }),
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const body = await res.json();
    return (body.result?.docs || []).map((d) => ({ id: d.id, ...d.data }));
  } catch {
    return [];
  }
};

const toIso = (v) => { const d = v ? new Date(String(v)) : null; return d && !Number.isNaN(d.getTime()) ? d.toISOString() : undefined; };

/** schema.org Event list for upcoming events that have a real date. */
export const eventsLd = (events) => {
  const now = Date.now();
  const items = events
    .map((e) => ({ e, start: toIso(e.dateISO || e.date) }))
    .filter(({ e, start }) => e.title && start && new Date(start).getTime() >= now - 86400000)
    .slice(0, 20)
    .map(({ e, start }) => ({
      '@type': 'Event',
      name: e.title,
      description: e.description || undefined,
      startDate: start,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      image: e.image || e.imageUrl || undefined,
      location: { '@type': 'Place', name: e.location || 'FOLK Vizag, Visakhapatnam', address: e.location ? `${e.location}, Visakhapatnam` : SITE.contact.address },
      organizer: { '@id': ORG_ID },
    }));
  if (!items.length) return null;
  return { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Upcoming FOLK Vizag events', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) };
};
