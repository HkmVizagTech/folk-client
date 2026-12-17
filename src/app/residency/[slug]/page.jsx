import { notFound } from 'next/navigation';
import PublicRoute from '../../../app-shell/PublicRoute';
import JsonLd from '../../../components/seo/JsonLd';
import { breadcrumbLd, buildMetadata, fetchResidencies, residenciesLd, residencySlug } from '../../../lib/seo/site';

export const revalidate = 600;

// The list is cached for ten minutes. A residency switched on a moment ago is not in it yet, so look again without the
// cache before giving a 404 (otherwise a brand-new residency 404s, and the 404 is cached too).
const find = async (slug) => {
  const match = (list) => list.find((r) => residencySlug(r.name) === slug);
  return match(await fetchResidencies()) || match(await fetchResidencies({ fresh: true }));
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const r = await find(slug);
  if (!r) return { title: 'Residency not found', robots: { index: false } };
  const rent = Number.isFinite(r.rentFrom) ? ` Rent from ₹${r.rentFrom.toLocaleString('en-IN')} a month.` : '';
  return buildMetadata({
    title: r.kind === 'classroom' ? `${r.name}: weekly FOLK class in Visakhapatnam` : `${r.name}: FOLK Residency in Visakhapatnam`,
    description: `${(r.about || (r.kind === 'classroom' ? 'A weekly FOLK class for students and working youth in Visakhapatnam.' : `A clean, vegetarian, devotional residency for students and working youth in Visakhapatnam.`)).slice(0, 150)}${rent}`,
    path: `/residency/${slug}`,
    image: r.coverImage || (r.gallery && r.gallery[0]) || '/og_image.png',
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const r = await find(slug);
  if (!r) notFound();
  return (
    <>
      <JsonLd data={[breadcrumbLd(r.name, `/residency/${slug}`), residenciesLd([r])].filter(Boolean)} />
      <PublicRoute path="/residency/[slug]" pageProps={{ residency: r }} />
    </>
  );
}
