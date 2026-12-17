import { notFound } from 'next/navigation';
import PublicRoute from '../../../app-shell/PublicRoute';
import JsonLd from '../../../components/seo/JsonLd';
import { breadcrumbLd, buildMetadata, fetchResidencies, residenciesLd, residencySlug } from '../../../lib/seo/site';

export const revalidate = 600;

const find = async (slug) => (await fetchResidencies()).find((r) => residencySlug(r.name) === slug);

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
