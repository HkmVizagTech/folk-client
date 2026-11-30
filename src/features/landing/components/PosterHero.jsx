import { useEffect, useMemo, useState } from 'react';
import { useFirestore } from '../../../hooks/useFirestore';
import { buildPosterSlides } from '../lib/posterSlides';
import LandingSection from './LandingSection';
import PosterInfo from './PosterInfo';
import PosterStage from './PosterStage';

const ROTATE_MS = 7000;

/**
 * What FOLK is doing next, as one compact card: poster left, details and
 * countdown right. A single-line header keeps the whole block short.
 * Renders nothing when there is nothing upcoming.
 */
const PosterHero = ({ onLoginClick }) => {
  const { data: trips } = useFirestore('trips');
  const { data: events } = useFirestore('events');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo(() => buildPosterSlides(trips, events), [trips, events]);

  useEffect(() => { setIndex(0); }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  if (!slides.length) return null;
  const current = slides[index] || slides[0];
  const go = (delta) => setIndex((i) => (i + delta + slides.length) % slides.length);

  return (
    <LandingSection id="upcoming" tone="white" className="py-12 sm:py-14 lg:py-16">
      <div data-reveal className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Coming up</p>
          <h2 className="mt-1.5 text-[clamp(1.6rem,2.8vw,2.1rem)] font-semibold leading-[1.2] tracking-tight text-ink">Come with us</h2>
        </div>
        <p className="max-w-md text-[14.5px] leading-relaxed text-ink-muted sm:text-right">Yatras, festivals and weekly programs, with friends your own age.</p>
      </div>
      <div data-reveal className="grid grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:grid-cols-[minmax(0,560px)_1fr]">
        <div className="min-w-0">
          <PosterStage slides={slides} index={index} onPrev={() => go(-1)} onNext={() => go(1)} onPause={setPaused} />
        </div>
        <div className="min-w-0 border-t border-line lg:border-l lg:border-t-0">
          <PosterInfo slide={current} slides={slides} index={index} onSelect={setIndex} onLoginClick={onLoginClick} />
        </div>
      </div>
    </LandingSection>
  );
};

export default PosterHero;
