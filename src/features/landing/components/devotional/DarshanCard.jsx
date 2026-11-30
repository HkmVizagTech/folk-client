import { useEffect, useState } from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { DARSHAN, darshanState } from '../../../../components/site/UtilityBar';
import { SITE } from '../../../../content/site';
import { cn } from '../../../../lib/utils';

const fmt = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`;
};

/** Temple darshan hours with a live open/closed indicator (Indian time), plus how to reach the temple. */
const DarshanCard = ({ className }) => {
  // Worked out after mount so server and browser agree on first paint.
  const [state, setState] = useState(null);
  useEffect(() => {
    setState(darshanState());
    const t = setInterval(() => setState(darshanState()), 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={cn('rounded-3xl border border-line bg-white p-6 sm:p-8', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Temple darshan</p>
        {state && (
          <span className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold', state.open ? 'bg-emerald-50 text-emerald-700' : 'bg-paper-dark text-ink-muted')}>
            <span className={cn('h-1.5 w-1.5 rounded-full', state.open ? 'animate-pulse bg-emerald-500' : 'bg-ink/30')} aria-hidden="true" />
            {state.open ? 'Open now' : 'Closed now'}
          </span>
        )}
      </div>
      <h3 className="mt-3 text-[clamp(1.4rem,2.4vw,1.8rem)] font-semibold leading-tight tracking-tight text-ink">Hare Krishna Vaikuntham, Visakhapatnam</h3>

      <ul className="mt-5 divide-y divide-line">
        {DARSHAN.map((w, i) => (
          <li key={w.from} className="flex items-center justify-between gap-4 py-3.5">
            <span className="flex items-center gap-3 text-[15px] font-semibold text-ink">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-navy"><Clock size={16} aria-hidden="true" /></span>
              {i === 0 ? 'Morning' : 'Evening'}
            </span>
            <span className="text-[15px] tabular-nums text-ink-muted">{fmt(w.from)} – {fmt(w.to)}</span>
          </li>
        ))}
      </ul>
      {state && <p className="mt-3 text-[13px] text-ink-muted">{state.text}.</p>}

      <p className="mt-5 flex gap-3 text-[14px] leading-relaxed text-ink-muted">
        <MapPin size={17} className="mt-0.5 shrink-0 text-navy" aria-hidden="true" />
        {SITE.contact.address}
      </p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {SITE.contact.mapsUrl && (
          <a href={SITE.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-navy px-5 text-[14px] font-semibold text-white transition-colors hover:bg-navy-800">
            <MapPin size={16} aria-hidden="true" /> Directions
          </a>
        )}
        <a href={`tel:${SITE.contact.phone.replace(/\s/g, '')}`} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-white px-5 text-[14px] font-semibold text-ink transition-colors hover:border-ink/30">
          <Phone size={16} aria-hidden="true" /> {SITE.contact.phone}
        </a>
      </div>
    </div>
  );
};

export default DarshanCard;
