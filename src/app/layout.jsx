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
  openGraph: { type: 'website', siteName: SITE.name, locale: 'en_IN' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: SITE.name },
};

export const viewport = { themeColor: '#FAF8F3', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${telugu.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
