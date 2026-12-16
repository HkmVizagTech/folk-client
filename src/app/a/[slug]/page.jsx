import CheckinRoute from './CheckinRoute';

// A check-in page is for the people standing in the room: never indexed, never in link previews.
export const metadata = {
  title: 'Class attendance',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function Page({ params }) {
  const { slug } = await params;
  return <CheckinRoute slug={slug} />;
}
