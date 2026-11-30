import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { Badge, Button } from '../../../components/ui';
import { cn } from '../../../lib/utils';
import { useCountdown } from '../hooks/useCountdown';

const Unit = ({ value, label }) => (
  <div className="min-w-0 flex-1 rounded-xl bg-paper px-1 py-2.5 text-center">
    <div className="text-[20px] font-semibold leading-none tabular-nums text-ink">{String(value).padStart(2, '0')}</div>
    <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</div>
  </div>
);

const Countdown = ({ target }) => {
  const c = useCountdown(target);
  if (!c || c.done) return null;
  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Time left">
      <Unit value={c.days} label="Days" />
      <Unit value={c.hours} label="Hrs" />
      <Unit value={c.minutes} label="Min" />
      <Unit value={c.seconds} label="Sec" />
    </div>
  );
};

/** The current poster's details, countdown and actions, plus the rest of the queue. */
const PosterInfo = ({ slide, slides, index, onSelect, onLoginClick }) => (
  <div className="flex h-full flex-col p-5 sm:p-6">
    <Badge className="w-fit border border-saffron/25 bg-saffron-50 uppercase tracking-label text-saffron-dark">{slide.kind}</Badge>
    <h3 className="user-text mt-3 text-[clamp(1.25rem,2vw,1.6rem)] font-semibold leading-snug tracking-tight text-ink">{slide.title}</h3>
    <p className="mt-3 flex flex-col gap-1.5 text-[14.5px] text-ink-muted">
      {slide.whenText && <span className="inline-flex items-center gap-2"><CalendarDays size={16} className="shrink-0" aria-hidden="true" /> {slide.whenText}</span>}
      {slide.place && <span className="user-text inline-flex items-center gap-2"><MapPin size={16} className="shrink-0" aria-hidden="true" /> {slide.place}</span>}
    </p>

    <div className="mt-4"><Countdown target={slide.when} /></div>

    <div className="mt-4 flex flex-wrap gap-2.5">
      {slide.href && (
        <Button asChild>
          <a href={slide.href}>View details <ArrowRight size={16} aria-hidden="true" /></a>
        </Button>
      )}
      <Button variant="secondary" onClick={onLoginClick}>Join FOLK</Button>
    </div>

    {slides.length > 1 && (
      <div className="mt-auto flex items-center gap-1.5 pt-4" role="tablist" aria-label="Choose an upcoming item">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={s.title}
            onClick={() => onSelect(i)}
            className="group flex h-6 items-center"
          >
            <span className={cn('block h-1.5 rounded-full transition-all', i === index ? 'w-7 bg-navy' : 'w-1.5 bg-ink/20 group-hover:bg-ink/40')} />
          </button>
        ))}
        <span className="ml-2 text-[12px] text-ink-muted">{index + 1} of {slides.length}</span>
      </div>
    )}
  </div>
);

export default PosterInfo;
