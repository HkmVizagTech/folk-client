import { Poppins, Noto_Sans_Telugu } from 'next/font/google';
import { SITE } from '../content/site';
import { SITE_URL, DEFAULT_DESCRIPTION } from '../lib/seo/site';
import Providers from '../app-shell/Providers';
import '../index.css';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], style: ['normal', 'italic'], variable: '--font-sans', display: 'swap' });

const telugu = Noto_Sans_Telugu({ subsets: ['telugu'], weight: ['400', '600'], variable: '--font-telugu', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name} — ${SITE.fullName}`, template: `%s | ${SITE.name}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE.name,
  manifest: '/manifest.json',
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
  keywords: ['FOLK Vizag', 'Hare Krishna youth club Visakhapatnam', 'ISKCON Vizag youth', 'HKM Vizag', 'Bhagavad Gita classes Visakhapatnam', 'kirtan Visakhapatnam', 'spiritual youth community Vizag', 'Krishna yatra from Visakhapatnam', 'hostel in Visakhapatnam', 'residency in Vizag', 'student hostel Vizag', 'vegetarian hostel Vizag', 'satvik hostel Vizag', 'FOLK Vizag', 'folkvizag'],
  authors: [{ name: SITE.name, url: SITE_URL }],
  creator: SITE.name,
  publisher: SITE.parent,
  category: 'religion',
  formatDetection: { telephone: true, email: true, address: true },
  alternates: { languages: { 'en-IN': '/' } },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined },
  other: { 'geo.region': 'IN-AP', 'geo.placename': 'Visakhapatnam' },
  openGraph: { type: 'website', siteName: SITE.name, locale: 'en_IN' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: SITE.name },
};

export const viewport = { themeColor: '#FFF9F0', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${telugu.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
