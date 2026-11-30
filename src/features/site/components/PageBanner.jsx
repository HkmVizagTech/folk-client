import { useContext, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
import Mandala from '../../landing/components/Mandala';
import { PhotoFallbackContext } from '../../../components/ui/Photo';

/**
 * Banner image spec (same for every page):
 *   desktop  1920 x 700   /banners/<slug>-desktop.jpg
 *   mobile   1080 x 1350  /banners/<slug>-mobile.jpg
 * Keep the subject on the right (desktop) / lower half (mobile): the headline
 * sits over the calm left side (desktop) / top (mobile). When the files are not
 * there yet the banner simply shows its soft gradient.
 */
export const BANNER_SIZES = { desktop: [1920, 700], mobile: [1080, 1350] };

const BannerImage = ({ slug }) => {
  const { claim } = useContext(PhotoFallbackContext);
  const [stage, setStage] = useState(0); // 0 = real banner files, 1 = stand-in photo, 2 = gradient only
  if (!slug || stage >= 2) return null;
  const [dw, dh] = BANNER_SIZES.desktop;
  const [mw, mh] = BANNER_SIZES.mobile;

  if (stage === 1) {
    const src = claim(`banner-${slug}`);
    if (!src) return null;
    // No banner file yet: show a framed photo instead (top on phones, right on desktop).
    return (
      <div className="pointer-events-none absolute inset-x-5 top-24 -z-10 h-[40%] overflow-hidden rounded-3xl shadow-premium-xl ring-4 ring-white md:inset-x-auto md:bottom-10 md:right-8 md:top-28 md:h-auto md:w-[40%] lg:right-12">
        <img src={src} alt="" loading="eager" decoding="async" className="h-full w-full object-cover" onError={() => setStage(2)} />
      </div>
    );
  }
  return (
    <>
      <picture className="absolute inset-0 -z-20">
        <source media="(min-width: 768px)" srcSet={`/banners/${slug}-desktop.jpg`} width={dw} height={dh} />
        <img
          src={`/banners/${slug}-mobile.jpg`}
          alt=""
          width={mw}
          height={mh}
          fetchPriority="high"
          decoding="async"
          onError={() => setStage(1)}
          className="h-full w-full object-cover object-[70%_center]"
        />
      </picture>
      {/* Keeps the headline readable on any picture: fades in from the text side. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-white/95 via-white/55 to-transparent md:bg-gradient-to-r md:from-white/95 md:via-white/60 md:to-transparent" aria-hidden="true" />
    </>
  );
};

/** Banner that opens every inner public page: 4:5 on phones, 1920:700 from tablet up. */
const PageBanner = ({ kicker, title, description, slug }) => (
  <section className="hero-light relative isolate flex aspect-[1080/1350] items-end overflow-hidden text-ink md:aspect-[1920/700] md:min-h-[440px] md:items-center">
    <Mandala className="pointer-events-none absolute -right-40 -top-48 -z-30 w-[620px] max-w-none text-saffron/15" />
    <BannerImage slug={slug} />
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-28 sm:px-6 md:pb-0 md:pt-24 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
        <SiteLink href="/" className="hover:text-ink">Home</SiteLink>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-saffron-dark">{title}</span>
      </nav>
      <p className="kicker mt-5">{kicker}</p>
      <h1 className="mt-3 max-w-2xl font-display text-[clamp(2.2rem,5vw,3.9rem)] font-semibold leading-[1.05] tracking-tight">{title}</h1>
      {description && <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">{description}</p>}
    </div>
  </section>
);

export default PageBanner;
