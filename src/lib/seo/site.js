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

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: `${SITE.name} — ${SITE.fullName}`,
  url: SITE_URL,
  logo: `${SITE_URL}/folk_logo_blue.png`,
  parentOrganization: { '@type': 'Organization', name: SITE.parent, url: SITE.parentUrl },
  email: SITE.contact.email,
  telephone: SITE.contact.phone,
  address: { '@type': 'PostalAddress', streetAddress: SITE.contact.address, addressCountry: 'IN' },
  sameAs: Object.values(SITE.social),
});
