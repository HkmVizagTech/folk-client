import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../../lib/utils';

const NavArrow = ({ side, onClick, children, label }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className={cn(
      'absolute top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-ink shadow-card transition-colors hover:bg-ink hover:text-white',
      side === 'left' ? 'left-3' : 'right-3',
    )}
  >
    {children}
  </button>
);

/** The current poster, filling its half of the card, with previous / next. */
const PosterStage = ({ slides, index, onPrev, onNext, onPause }) => {
  const s = slides[index] || slides[0];
  // The column is exactly the poster's 3:2 shape, so the image fills it edge to edge.
  const img = (
    <img
      key={s.id}
      src={s.image}
      alt={`${s.title} poster`}
      loading="eager"
      className="poster-in block h-full w-full object-cover"
    />
  );
  return (
    <div
      className="relative aspect-[3/2] w-full overflow-hidden bg-paper-dark"
      onMouseEnter={() => onPause(true)}
      onMouseLeave={() => onPause(false)}
    >
      {s.href ? <a href={s.href} className="block h-full w-full" aria-label={s.title}>{img}</a> : img}
      {slides.length > 1 && (
        <>
          <NavArrow side="left" onClick={onPrev} label="Previous"><ChevronLeft size={19} /></NavArrow>
          <NavArrow side="right" onClick={onNext} label="Next"><ChevronRight size={19} /></NavArrow>
        </>
      )}
    </div>
  );
};

export default PosterStage;
