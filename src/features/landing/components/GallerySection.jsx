import { ArrowUpRight } from 'lucide-react';
import Photo from '../../../components/ui/Photo';
import { photoUrl } from '../../../lib/media';
import { cn } from '../../../lib/utils';
import { GALLERY_TILES } from '../lib/content';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';
import SectionLink from './SectionLink';
import SiteLink from '../../../components/site/SiteLink';
import { useSiteContent } from '../../../lib/siteContent';

// [photo file, picture to use until that file exists]. Dedicated gallery photos win when added.
const SLOTS = {
  Festivals: ['gallery-festivals', photoUrl('program-festivals-v2')],
  'Youth Programs': ['gallery-youth', photoUrl('program-youth')],
  Seva: ['gallery-seva', photoUrl('seva-meals')],
  Workshops: ['gallery-workshops', photoUrl('workshop-classroom')],
  'Kirtan Nights': ['gallery-kirtan', photoUrl('club-chants')],
  Yatras: ['gallery-yatras', photoUrl('program-yatras')],
};

const Tile = ({ title, caption, span, image }) => {
  const [name, fallback] = SLOTS[title] || [];
  return (
    <SiteLink data-reveal href="/gallery" className={cn('group flex flex-col rounded-2xl', span)}>
      <Photo
        name={image ? undefined : name}
        fallback={image || fallback}
        alt=""
        className="min-h-[200px] flex-1 rounded-2xl"
        imgClassName="transition-transform duration-700 group-hover:scale-105"
      />
      <div className="flex items-start justify-between gap-3 pt-3.5">
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold tracking-tight text-ink">{title}</h3>
          <p className="mt-0.5 text-[13.5px] leading-5 text-ink-muted">{caption}</p>
        </div>
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors group-hover:border-navy group-hover:bg-navy group-hover:text-white">
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </div>
    </SiteLink>
  );
};

const GallerySection = ({ standalone = false }) => {
  const { data } = useSiteContent('gallery');
  const tiles = Array.isArray(data?.items) && data.items.length > 0 ? data.items.filter((t) => t.active !== false) : GALLERY_TILES;
  return (
  <LandingSection id="gallery" tone="paper">
    <SectionHeading
      eyebrow="Gallery"
      title={data?.headline || 'Moments that bring'}
      accent={data?.headline ? (data.accent || '') : 'the club together.'}
      body={data?.body || 'Festivals, youth sessions, seva shifts and the long road trips in between: a look at what an ordinary year at FOLK Vizag looks like.'}
      action={!standalone && <SectionLink href="/gallery">View gallery</SectionLink>}
    />
    <div className="mt-12 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map((t, i) => <Tile key={t.title + i} title={t.title} caption={t.caption} image={t.image} span="" />)}
    </div>
  </LandingSection>
  );
};

export default GallerySection;
