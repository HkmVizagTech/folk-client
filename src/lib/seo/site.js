import { SITE } from '../../content/site';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.folkvizag.org').replace(/\/+$/, '');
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
  alternateName: [SITE.name, 'FOLK Visakhapatnam'],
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

/** Public, cached list of the active FOLK residencies (name, address, rent, amenities, photos). */
export const fetchResidencies = async ({ fresh = false } = {}) => {
  try {
    const res = await fetch(`${BACKEND}/listPublicResidencies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: {} }),
      ...(fresh ? { cache: 'no-store' } : { next: { revalidate: 600 } }),
    });
    if (!res.ok) return [];
    const body = await res.json();
    return Array.isArray(body.result) ? body.result : [];
  } catch {
    return [];
  }
};

/** The questions people type into search about a hostel / residency, answered from what the site really offers. */
export const RESIDENCY_FAQ = [
  { q: 'Is there a hostel or residency for students and working youth in Visakhapatnam (Vizag)?', a: 'Yes. FOLK Vizag, the youth club of the Hare Krishna Movement, Visakhapatnam, runs temple residencies for students and working youth who want a clean, disciplined, devotional place to stay near the temple.' },
  { q: 'What is the food like at the FOLK residency?', a: 'Pure vegetarian sattvic prasadam: simple, nutritious, freshly prepared meals offered to Krishna, in a clean environment free from smoking and drinking.' },
  { q: 'How do I book a stay at a FOLK residency in Vizag?', a: 'Sign in as a FOLK member, open Hostel, choose the residency and send a request with your check-in and check-out dates. The devotee who runs that residency reviews it and approves your stay.' },
  { q: 'Where is the FOLK Vizag residency located?', a: 'Our centre is at Chaitanya Bhavan, Hare Krishna Vaikuntham Cultural Centre, IIM Road, opposite Akshaya Patra Foundation, Gambhiram, Visakhapatnam, Andhra Pradesh 531163. Each residency page lists its own address.' },
  { q: 'Who can stay at a FOLK residency?', a: 'Students and young professionals who want to live in a progressive association with like-minded people and follow a regular, peaceful routine.' },
];

export const faqLd = (items = RESIDENCY_FAQ) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

/** One Hostel entry per active residency, so search engines can show each of them as a local lodging result. */
export const residenciesLd = (list) => {
  const items = list.filter((r) => r.name && r.kind !== 'classroom').map((r) => ({
    '@type': 'Hostel',
    name: r.name,
    description: r.about || `${r.name}: a devotional hostel and residency for students and working youth, run by FOLK Vizag in Visakhapatnam.`,
    url: `${SITE_URL}/residency`,
    image: r.coverImage || (r.gallery && r.gallery[0]) || `${SITE_URL}/og_image.png`,
    telephone: r.contactPhone || SITE.contact.phone,
    address: { '@type': 'PostalAddress', streetAddress: r.address || SITE.contact.address, addressLocality: 'Visakhapatnam', addressRegion: 'Andhra Pradesh', addressCountry: 'IN' },
    amenityFeature: (r.amenities || []).map((a) => ({ '@type': 'LocationFeatureSpecification', name: a, value: true })),
    priceRange: Number.isFinite(r.rentFrom) ? `From ₹${r.rentFrom}` : undefined,
    hasMap: r.mapUrl || undefined,
    parentOrganization: { '@id': ORG_ID },
  }));
  if (!items.length) return null;
  return { '@context': 'https://schema.org', '@type': 'ItemList', name: 'FOLK Vizag residencies and hostels in Visakhapatnam', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) };
};

/** URL-friendly name of a residency, used for its own shareable page: /residency/<slug>. */
export const residencySlug = (name) => String(name || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
