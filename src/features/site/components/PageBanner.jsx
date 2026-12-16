import { ArrowUpRight, ChevronRight } from 'lucide-react';
import SiteLink from '../../../components/site/SiteLink';
import Photo from '../../../components/ui/Photo';

/**
 * Header picture of every inner page, by page. Spans the full page width, and the picture is shown whole (3:2, never cropped or covered by text): beside the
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

/**
 * Pages with a whole-picture header banner. Pictures are never cropped: phones show the whole picture with the heading under it; from md up the heading sits
 * beside the picture in a short banner. Pages not listed here keep the picture beside the heading until
 * their wide banner is uploaded as <name>.jpg in the media bucket.
 */
const WIDE_BANNERS = {
  // `mobile`: a separate portrait picture for phones, `mobileShape` its aspect-ratio class.
  about: { name: 'banner-about' },
  programs: { name: 'banner-programs' },
  events: { name: 'banner-events', mobile: 'banner-events-m', mobileShape: 'aspect-[2/3]' },
  residency: { name: 'banner-residency', mobile: 'banner-residency-m', mobileShape: 'aspect-[4/5]' },
  // Until their own header picture is uploaded, these use the club's existing 3:2 photos in the same layout.
  gallery: { name: 'seva-meals' },
  contact: { name: 'program-youth' },
  trips: { name: 'program-yatras' },
};

/** Short highlights and two buttons under the heading of the whole-picture headers. */
const HIGHLIGHTS = {
  about: { chips: ['Youth club of HKM Vizag', 'Students and young professionals', 'Free to join'], primary: ['Explore programs', '/programs'], secondary: ['Contact us', '/contact'] },
  programs: { chips: ['Weekly class', 'Kirtan and Gita', 'Seva and yatras'], primary: ['See events', '/events'], secondary: ['Contact us', '/contact'] },
  events: { chips: ['Open to everyone', 'Free entry', 'Prasadam for all'], primary: ['Plan a yatra', '/trips'], secondary: ['Contact us', '/contact'] },
  gallery: { chips: ['Kirtan and seva', 'Workshops', 'Residency and yatras'], primary: ['Join an event', '/events'], secondary: ['Contact us', '/contact'] },
  contact: { chips: ['Call', 'WhatsApp', 'Visit us'], primary: ['Explore programs', '/programs'], secondary: ['See events', '/events'] },
  trips: { chips: ['Group travel', 'With a FOLK guide', 'Stay and prasadam'], primary: ['See events', '/events'], secondary: ['Contact us', '/contact'] },
  residency: { chips: ['Vegetarian meals', 'Wi-Fi and study space', 'Weekly FOLK class'], primary: ['Call to book a stay', '/contact'], secondary: ['See programs', '/programs'] },
};

/** Banner that opens every inner public page: a breadcrumb, the page name, and its header picture. */
const PageBanner = ({ kicker, title, description, slug, photo }) => {
  const wide = !photo && WIDE_BANNERS[slug];
  const hl = HIGHLIGHTS[slug];
  const name = photo || BANNER_PHOTOS[slug];
  if (wide) {
    return (
      <section className="bg-saffron-50 text-ink">
        {/* Phones: the whole picture across the width, the heading under it. From md up: a short banner with the heading
            on the left and the whole picture, at its own shape (3:2, never cropped), on the right. */}
        <div className="mx-auto mt-24 grid max-w-[1500px] sm:mt-28 md:mt-0 md:grid-cols-[minmax(0,1fr)_min(48vw,680px)] md:items-center md:gap-12 md:px-8 md:pb-14 md:pt-32 lg:px-12 xl:px-16">
          <div className="relative md:col-start-2 md:row-start-1">
            {/* a soft tile behind the picture gives it depth on a computer */}
            <span aria-hidden="true" className="absolute -bottom-4 -left-4 hidden h-full w-full rounded-[2rem] bg-saffron-100 md:block" />
            {wide.mobile ? (
              <>
                <Photo name={wide.mobile} alt="" priority className={`${wide.mobileShape} w-full md:hidden`} />
                <Photo name={wide.name} alt="" priority className="relative hidden aspect-[3/2] w-full rounded-[2rem] border-[5px] border-white shadow-premium-xl md:block" />
              </>
            ) : (
              <Photo name={wide.name} alt="" priority className="relative aspect-[3/2] w-full md:rounded-[2rem] md:border-[5px] md:border-white md:shadow-premium-xl" />
            )}
          </div>
          <div className="min-w-0 px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8 md:col-start-1 md:row-start-1 md:p-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
              <SiteLink href="/" className="inline-flex min-h-[44px] items-center hover:text-ink sm:min-h-0">Home</SiteLink>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="text-saffron-dark">{kicker}</span>
            </nav>
            <h1 className="mt-4 font-display text-[clamp(1.9rem,4.6vw,3.4rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">{title}</h1>
            {description && <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-muted sm:text-[17px]">{description}</p>}
            {hl && (
              <>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {hl.chips.map((c, i) => (
                    <li key={c} className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-ink ${['bg-saffron-100', 'bg-sage', 'bg-blush'][i % 3]}`}>{c}</li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <SiteLink href={hl.primary[1]} className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-saffron px-6 text-[15px] font-semibold text-ink transition hover:bg-saffron-dark active:scale-[0.98]">{hl.primary[0]} <ArrowUpRight size={17} aria-hidden="true" /></SiteLink>
                  <SiteLink href={hl.secondary[1]} className="inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full border border-line bg-white px-6 text-[15px] font-semibold text-ink transition hover:bg-paper active:scale-[0.98]">{hl.secondary[0]}</SiteLink>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="relative bg-saffron-50 text-ink">
      <div className="grid w-full items-center gap-8 px-4 pb-10 pt-28 sm:px-6 sm:pb-12 sm:pt-32 md:grid-cols-[minmax(0,1fr)_clamp(380px,40vw,780px)] md:gap-12 lg:px-10 xl:px-16 2xl:px-24">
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
