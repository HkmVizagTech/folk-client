import { SITE_URL, fetchResidencies, fetchTrips, residencySlug } from '../lib/seo/site';

export const revalidate = 3600;

const STATIC = ['/', '/about', '/programs', '/events', '/trips', '/residency', '/gallery', '/contact'];

export default async function sitemap() {
  const [trips, residencies] = await Promise.all([fetchTrips(), fetchResidencies()]);
  const lastModified = new Date();
  return [
    ...STATIC.map((p) => ({ lastModified, url: `${SITE_URL}${p === '/' ? '' : p}`, changeFrequency: p === '/' ? 'weekly' : 'monthly', priority: p === '/' ? 1 : p === '/residency' ? 0.9 : 0.7 })),
    ...residencies.filter((r) => r.name).map((r) => ({ lastModified, url: `${SITE_URL}/residency/${residencySlug(r.name)}`, changeFrequency: 'monthly', priority: 0.8 })),
    ...trips.filter((t) => t.slug).map((t) => ({ lastModified, url: `${SITE_URL}/trip/${t.slug}`, changeFrequency: 'weekly', priority: 0.8 })),
  ];
}
