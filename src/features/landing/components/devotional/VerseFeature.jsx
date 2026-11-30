import { useEffect, useState } from 'react';
import { BookOpenText } from 'lucide-react';
import { VERSES, verseOfTheDay } from '../../../../content/wisdom';
import { cn } from '../../../../lib/utils';

/** Today's Bhagavad-gita verse, the same one members see on their home screen. */
const VerseFeature = ({ className }) => {
  // The verse follows the date in India, so choose it after mount to keep first paint identical on server and client.
  const [verse, setVerse] = useState(VERSES[0]);
  useEffect(() => { setVerse(verseOfTheDay()); }, []);

  return (
    <figure className={cn('relative flex flex-col justify-between overflow-hidden rounded-3xl bg-navy p-7 text-white sm:p-10', className)}>
      <svg viewBox="0 0 120 120" className="pointer-events-none absolute -right-6 -top-6 h-48 w-48 text-white/[0.07]" aria-hidden="true" fill="currentColor">
        <path d="M60 8c-12 22-12 54 0 78 12-24 12-56 0-78Zm0 78c-20-8-44-12-58-6 10 16 36 22 58 6Zm0 0c20-8 44-12 58-6-10 16-36 22-58 6Z" />
      </svg>
      <p className="relative inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-marigold-light">
        <BookOpenText size={15} aria-hidden="true" /> Verse of the day
      </p>
      <blockquote className="relative mt-6 text-[clamp(1.35rem,2.6vw,2rem)] font-medium leading-[1.4] tracking-tight">
        &ldquo;{verse.text}&rdquo;
      </blockquote>
      <figcaption className="relative mt-8 flex items-center gap-3 text-[14px] font-semibold text-white/80">
        <span className="h-px w-8 bg-marigold" aria-hidden="true" /> {verse.ref}
      </figcaption>
    </figure>
  );
};

export default VerseFeature;
