'use client';

import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import dynamic from 'next/dynamic';
import { PublicLayout } from '../features/site';
import Landing from '../features/landing';
import AboutPage from '../features/site/pages/AboutPage';
import ProgramsPage from '../features/site/pages/ProgramsPage';
import EventsPage from '../features/site/pages/EventsPage';
import ResidencyPage from '../features/site/pages/ResidencyPage';
import GalleryPage from '../features/site/pages/GalleryPage';
import ResidencyDetailPage from '../features/site/pages/ResidencyDetailPage';
import ContactPage from '../features/site/pages/ContactPage';

// Dashboard shell and sign-in only load for visitors who need them, keeping the public pages light.
const App = dynamic(() => import('../App'), { ssr: false });
const Login = dynamic(() => import('../features/auth'), { ssr: false });

const PAGES = {
  '/': Landing,
  '/about': AboutPage,
  '/programs': ProgramsPage,
  '/events': EventsPage,
  '/residency': ResidencyPage,
  '/gallery': GalleryPage,
  '/contact': ContactPage,
  '/residency/[slug]': ResidencyDetailPage,
};

/**
 * One public, crawlable page. It is always server-rendered as the public view
 * (so search engines and link previews get real HTML); once a signed-in user is
 * known on the client, the same URL swaps to the dashboard shell.
 */
export default function PublicRoute({ path, pageProps }) {
  const { user } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  if (user) return <App />;
  if (showLogin) return <Login />;

  const Page = PAGES[path];
  const login = () => setShowLogin(true);
  return (
    <PublicLayout path={path.startsWith('/residency') ? '/residency' : path} onLoginClick={login}>
      <Page onLoginClick={login} {...pageProps} />
    </PublicLayout>
  );
}
