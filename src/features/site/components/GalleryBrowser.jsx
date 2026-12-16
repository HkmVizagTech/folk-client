import { useMemo, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { photoUrl } from '../../../lib/media';
import { cn } from '../../../lib/utils';
import { useSiteContent } from '../../../lib/siteContent';
import Lightbox from '../../gallery/components/Lightbox';
import { useLightbox } from '../../gallery/hooks/useLightbox';
import LandingSection from '../../landing/components/LandingSection';

// The club's own photographs, by what they show. Shown whole, in their own shapes.
const PHOTOS = [
  { name: 'club-chants', group: 'Kirtan', caption: 'Kirtan with the youth' },
  { name: 'gallery-kirtan', group: 'Kirtan', caption: 'Kirtan night' },
  { name: 'seva-meals', group: 'Seva', caption: 'Serving prasadam' },
  { name: 'program-seva', group: 'Seva', caption: 'Seva together' },
  { name: 'workshop-mind', group: 'Learning', caption: 'A workshop on the mind' },
  { name: 'workshop-classroom', group: 'Learning', caption: 'Learning in the classroom' },
  { name: 'program-workshops', group: 'Learning', caption: 'Workshop journals' },
  { name: 'guide-mentor', group: 'Learning', caption: 'One-to-one guidance' },
  { name: 'program-sessions', group: 'Learning', caption: 'Scripture and beads' },
  { name: 'program-youth', group: 'Learning', caption: 'Notes and reflection' },
  { name: 'program-sadhana', group: 'Youth', caption: 'Daily sadhana' },
  { name: 'residency-morning', group: 'Residency', caption: 'Morning at the residency' },
  { name: 'residency-room', group: 'Residency', caption: 'A residency room' },
  { name: 'residency-dining', group: 'Residency', caption: 'Dining hall' },
  { name: 'program-yatras', group: 'Yatras', caption: 'On yatra' },
].map((p) => ({ src: photoUrl(p.name), group: p.group, caption: p.caption }));

const Tile = ({ item, onOpen }) => (
  <li className="mb-4 break-inside-avoid sm:mb-5">
    <button type="button" onClick={onOpen} aria-label={`Open photo: ${item.caption}`}
      className="group relative block w-full overflow-hidden rounded-3xl bg-sand text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2">
      <img src={item.src} alt={item.caption} loading="lazy" decoding="async" className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
        onError={(e) => { e.currentTarget.closest('li').style.display = 'none'; }} />
      <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink opacity-0 shadow-premium-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true"><Maximize2 size={15} /></span>
    </button>
    <p className="mt-2 px-1 text-[14px] font-semibold text-ink">{item.caption}</p>
  </li>
);

/** The public gallery: filter by what the photo shows, masonry in each picture's own shape, full-screen viewer. */
const GalleryBrowser = () => {
  const { data } = useSiteContent('gallery');
  const [group, setGroup] = useState('All');
  // Pictures the admin added under Website content join the grid, filed under their title.
  const all = useMemo(() => {
    const added = (Array.isArray(data?.items) ? data.items : []).filter((t) => t.image && t.active !== false)
      .map((t) => ({ src: t.image, group: t.title, caption: t.caption || t.title }));
    return [...added, ...PHOTOS];
  }, [data]);
  const groups = useMemo(() => ['All', ...new Set(all.map((p) => p.group))], [all]);
  const shown = group === 'All' ? all : all.filter((p) => p.group === group);
  const lightbox = useLightbox(shown.length);

  return (
    <LandingSection id="gallery" tone="paper">
      <div role="tablist" aria-label="Filter photos" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {groups.map((g) => (
          <button key={g} type="button" role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
            className={cn('min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-5 text-[14px] font-semibold transition-colors',
              group === g ? 'bg-navy text-white' : 'bg-white text-ink-soft shadow-soft hover:bg-saffron-50')}>
            {g}
          </button>
        ))}
      </div>
      <ul className="mt-8 columns-2 gap-4 sm:gap-5 lg:columns-3">
        {shown.map((item, i) => <Tile key={`${group}-${item.src}`} item={item} onOpen={() => lightbox.open(i)} />)}
      </ul>
      <Lightbox items={shown} index={lightbox.index} onClose={lightbox.close} onStep={lightbox.step} />
    </LandingSection>
  );
};

export default GalleryBrowser;
