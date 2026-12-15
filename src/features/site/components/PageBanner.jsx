import { useContext, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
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
          onError={() => setStage(2)}
          className="h-full w-full object-cover object-[70%_center]"
        />
      </picture>
      {/* Keeps the headline readable on any picture: fades in from the text side. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-sand/95 via-sand/70 to-sand/30 md:bg-gradient-to-r md:from-sand/95 md:via-sand/70 md:to-transparent" aria-hidden="true" />
    </>
  );
};

/** Banner that opens every inner public page: a breadcrumb, then the page name set very large. */
const PageBanner = ({ kicker, title, description, slug }) => (
  <section className="relative isolate overflow-hidden bg-saffron-50/70 text-ink">
    <BannerImage slug={slug} />
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-28 sm:px-6 sm:pb-12 sm:pt-32 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
        <SiteLink href="/" className="inline-flex min-h-[44px] items-center hover:text-ink sm:min-h-0">Home</SiteLink>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-saffron-dark">{kicker}</span>
      </nav>
      <h1 className="mt-5 font-display text-[clamp(1.75rem,4.6vw,3.3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">{title}</h1>
      <div className="mt-4">
        {description && <p className="max-w-xl text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">{description}</p>}
      </div>
    </div>
  </section>
);

export default PageBanner;
