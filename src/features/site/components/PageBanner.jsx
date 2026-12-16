import { ChevronRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
import Photo from '../../../components/ui/Photo';

/**
 * Header picture of every inner page, by page. Shown whole (3:2, never cropped or covered by text): beside the
 * heading on a computer, under it on a phone. Pictures are the club's own photos in the media bucket.
 */
export const BANNER_PHOTOS = {
  about: 'guide-mentor',
  programs: 'workshop-classroom',
  events: 'club-chants',
  residency: 'residency-morning',
  gallery: 'seva-meals',
  contact: 'program-youth',
  trips: 'program-yatras',
};

/** Banner that opens every inner public page: a breadcrumb, the page name, and its header picture. */
const PageBanner = ({ kicker, title, description, slug, photo }) => {
  const name = photo || BANNER_PHOTOS[slug];
  return (
    <section className="relative bg-saffron-50 text-ink">
      <div className="mx-auto grid w-full max-w-[1400px] items-center gap-8 px-4 pb-10 pt-28 sm:px-6 sm:pb-12 sm:pt-32 md:grid-cols-[minmax(0,1fr)_minmax(0,440px)] md:gap-12 lg:px-8">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
            <SiteLink href="/" className="inline-flex min-h-[44px] items-center hover:text-ink sm:min-h-0">Home</SiteLink>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="text-saffron-dark">{kicker}</span>
          </nav>
          <h1 className="mt-5 font-display text-[clamp(1.75rem,4.6vw,3.3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">{title}</h1>
          {description && <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">{description}</p>}
        </div>
        {name && (
          <Photo name={name} alt="" priority className="aspect-[3/2] w-full rounded-3xl md:justify-self-end" />
        )}
      </div>
    </section>
  );
};

export default PageBanner;
