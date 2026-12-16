import { useEffect } from 'react';
import { SiteHeader, SiteFooter } from '../../../components/site/SiteChrome';
import SmoothScroll from '../../../components/motion/SmoothScroll';
import FloatingContact from '../../landing/components/FloatingContact';

/** Public website chrome: floating header, footer and the quick-contact button around one page. */
const PublicLayout = ({ path, onLoginClick, signedIn = false, children }) => {
  useEffect(() => { if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true }); else window.scrollTo({ top: 0 }); }, [path]);
  return (
    <div className="min-h-screen overflow-x-clip bg-paper font-sans text-ink">
      <SmoothScroll />
      <SiteHeader onLoginClick={onLoginClick} active={path} signedIn={signedIn} />
      <main>{children}</main>
      <SiteFooter />
      {path !== '/contact' && <FloatingContact />}
    </div>
  );
};

export default PublicLayout;
