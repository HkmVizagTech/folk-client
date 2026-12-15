import { useEffect, useState } from 'react';
import { Modal } from '../../../components/ui';
import { ArrowUpRight, Check, Phone, Users, CalendarClock, ChevronLeft, ChevronRight, Home, MapPin } from 'lucide-react';
import { callApi } from '../../../lib/api';
import LandingSection from './LandingSection';
import SectionHeading from './SectionHeading';

const BENEFITS = ['Live in a pristine environment', 'Stay with like-minded persons', 'Keep away from unhealthy habits', 'Healthy, nutritious, delicious food', 'Make your life meaningful'];

const TONES = ['bg-navy-100', 'bg-sage', 'bg-blush', 'bg-sand'];

const classWhen = (r) => {
  const c = r.nextClass;
  if (!c) return null;
  const d = new Date(c.startsAt);
  return {
    day: new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: r.timezone }).format(d),
    time: new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: r.timezone }).format(d),
  };
};

const photosOf = (r) => [...new Set([r.coverImage, ...(r.gallery || [])].filter(Boolean))];

/** The full story of one residency: a photo gallery, what the class is, where it is and when it next meets. */
const Detail = ({ r, tone }) => {
  const photos = photosOf(r);
  const [i, setI] = useState(0);
  const when = classWhen(r);
  const step = (d) => setI((x) => (x + d + photos.length) % photos.length);
  return (
    <div className="space-y-6">
      <div>
        <div className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl ${tone}`}>
          {photos.length ? (
            <img key={photos[i]} src={photos[i]} alt={`${r.name} photo ${i + 1}`} className="h-full w-full object-cover" />
          ) : <Home size={88} strokeWidth={1.1} className="text-ink/15" aria-hidden="true" />}
          {photos.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-premium-lg transition hover:scale-105"><ChevronLeft size={20} /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-premium-lg transition hover:scale-105"><ChevronRight size={20} /></button>
              <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-[12px] font-semibold tabular-nums text-ink shadow-premium-sm">{i + 1} / {photos.length}</span>
            </>
          )}
        </div>
        {photos.length > 1 && (
          <div className="-mx-2 mt-1 flex gap-2.5 overflow-x-auto p-2">
            {photos.map((src, k) => (
              <button key={src} type="button" onClick={() => setI(k)} aria-label={`Show photo ${k + 1}`} aria-current={k === i ? 'true' : undefined}
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-2xl transition sm:h-16 sm:w-16 ${k === i ? 'ring-2 ring-navy ring-offset-2' : 'opacity-60 hover:opacity-100'}`}>
                <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      {(r.rentFrom !== null || r.sharing || r.forWhom) && (
        <div className="grid gap-3 sm:grid-cols-3">
          {r.rentFrom !== null && <div className="rounded-2xl bg-saffron-100 p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Rent from</p><p className="mt-1 text-[20px] font-semibold text-ink">₹{Number(r.rentFrom).toLocaleString('en-IN')}<span className="text-[13px] font-medium text-ink-soft"> / month</span></p></div>}
          {r.sharing && <div className="rounded-2xl bg-sage p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Rooms</p><p className="mt-1 text-[16px] font-semibold text-ink">{r.sharing}</p></div>}
          {r.forWhom && <div className="rounded-2xl bg-blush p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">For</p><p className="user-text mt-1 text-[16px] font-semibold leading-snug text-ink">{r.forWhom}</p></div>}
        </div>
      )}

      {r.about && <p className="user-text whitespace-pre-line text-[15.5px] leading-7 text-ink-soft">{r.about}</p>}

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className={`rounded-2xl p-4 ${tone}`}>
          <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"><CalendarClock size={15} className="text-navy" aria-hidden="true" /> Next class</dt>
          <dd className="mt-2 text-[16px] font-semibold leading-snug text-ink">{when ? when.day : 'Day to be announced'}</dd>
          {when && <dd className="text-[14px] text-ink-soft">{when.time}</dd>}
        </div>
        <div className="rounded-2xl bg-sand p-4">
          <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"><MapPin size={15} className="text-navy" aria-hidden="true" /> Find us</dt>
          <dd className="user-text mt-2 text-[15px] leading-snug text-ink">{r.address || 'Address coming soon'}</dd>
        </div>
      </dl>

      {r.amenities?.length > 0 && (
        <div>
          <h4 className="text-[15px] font-semibold text-ink">What is included</h4>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {r.amenities.map((a) => <li key={a} className="flex items-center gap-2.5 text-[14.5px] text-ink-soft"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage text-navy"><Check size={14} aria-hidden="true" /></span>{a}</li>)}
          </ul>
        </div>
      )}

      <p className="text-[14px] leading-6 text-ink-soft"><span className="font-semibold text-ink">You pay the rent, leave the rest to us. </span>Maintenance, facilities and bills are managed by professionals.</p>

      <div className="rounded-2xl border border-line p-4 text-[14px] leading-6 text-ink-soft">
        <span className="font-semibold text-ink">Weekly class: </span>
        the residency holds a FOLK class once a week. Turn up on the class day and scan the QR at the door to mark your attendance.
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
      {r.contactPhone && (
        <a href={`tel:${r.contactPhone.replace(/\s/g, '')}`} className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-saffron-100 px-6 text-[15px] font-semibold text-ink transition hover:bg-saffron/30 active:scale-[0.98]">
          <Phone size={17} aria-hidden="true" /> Call {r.contactPhone}
        </a>
      )}
      {r.mapUrl && (
        <a href={r.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white transition hover:bg-navy-600 active:scale-[0.98]">
          Get directions <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      )}
      </div>
    </div>
  );
};

const Card = ({ r, tone, onOpen }) => {
  const c = r.nextClass;
  const d = c ? new Date(c.startsAt) : null;
  const day = d ? new Intl.DateTimeFormat('en-IN', { weekday: 'long', timeZone: r.timezone }).format(d) : null;
  const time = d ? new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: r.timezone }).format(d) : null;
  return (
    <article
      data-reveal
      role="button"
      tabIndex={0}
      aria-label={`${r.name}: view details`}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
      className="group flex cursor-pointer flex-col rounded-[2rem] border border-line bg-white p-3 transition-shadow hover:shadow-premium-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
    >
      <div className={`relative h-56 overflow-hidden rounded-3xl ${tone}`}>
        {r.coverImage ? (
          <img src={r.coverImage} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <Home size={88} strokeWidth={1.1} className="absolute inset-0 m-auto text-ink/15" aria-hidden="true" />
        )}
        {photosOf(r).length > 1 && <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-ink shadow-premium-sm">{photosOf(r).length} photos</span>}
        <span className="absolute left-3 top-3 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-saffron-dark shadow-premium-sm">Weekly class</span>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
        <span className="relative z-10 -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-navy text-white ring-4 ring-white"><MapPin size={22} aria-hidden="true" /></span>
        <h3 className="user-text mt-3 text-[21px] font-semibold leading-snug tracking-tight text-ink">{r.name}</h3>
        {r.address && <p className="user-text mt-1.5 text-[14.5px] leading-6 text-ink-muted">{r.address}</p>}

        {(r.rentFrom !== null || r.sharing) && (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-[13px] font-semibold text-ink">
            {r.rentFrom !== null && <span className="rounded-full bg-saffron-100 px-3 py-1">From ₹{Number(r.rentFrom).toLocaleString('en-IN')} / month</span>}
            {r.sharing && <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1"><Users size={13} aria-hidden="true" /> {r.sharing}</span>}
          </p>
        )}
        {r.amenities?.length > 0 && (
          <p className="mt-3 text-[13.5px] leading-6 text-ink-muted">{r.amenities.slice(0, 3).join(' · ')}{r.amenities.length > 3 ? ` · +${r.amenities.length - 3} more` : ''}</p>
        )}

        <div className={`mt-5 flex items-center gap-4 rounded-2xl p-4 ${tone}`}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-navy"><CalendarClock size={20} aria-hidden="true" /></span>
          {c ? (
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Next class</p>
              <p className="text-[16px] font-semibold leading-tight text-ink">{day}</p>
              <p className="text-[14px] font-medium text-ink-soft">{time}</p>
            </div>
          ) : (
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Next class</p>
              <p className="text-[15px] font-semibold leading-snug text-ink">Day to be announced</p>
            </div>
          )}
        </div>

        {r.mapUrl && (
          <a href={r.mapUrl} onClick={(e) => e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-navy px-6 text-[14.5px] font-semibold text-white transition hover:bg-navy-600 active:scale-[0.98]">
            Get directions <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
};

/**
 * The FOLK residencies an admin has set up, with their address and weekly class. Reads a public endpoint that never
 * exposes the check-in QR. Renders nothing until there is at least one, so a visitor never meets an empty band.
 */
const ResidenciesList = () => {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(null);
  useEffect(() => {
    let alive = true;
    callApi('listPublicResidencies', {}).then((r) => { if (alive && Array.isArray(r)) setRows(r); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!rows.length) return null;
  return (
    <LandingSection id="centres" tone="white">
      <SectionHeading
        eyebrow="FOLK Residency"
        title="Home away"
        accent="from home."
        body="Sattvic living provides all-round growth: eat healthy, live healthy, stay with gentle persons. Find out which residency is nearest to your college or workplace."
      />
      <ul className="mt-8 flex flex-wrap gap-2.5">
        {BENEFITS.map((b) => <li key={b} className="rounded-full bg-sand px-4 py-2 text-[13.5px] font-medium text-ink-soft">{b}</li>)}
      </ul>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {rows.map((r, i) => <Card key={r.name + i} r={r} tone={TONES[i % TONES.length]} onOpen={() => setOpen(i)} />)}
      </div>
      <Modal open={open !== null} onClose={() => setOpen(null)} size="lg" title={open !== null ? rows[open].name : ''}>
        {open !== null && <Detail r={rows[open]} tone={TONES[open % TONES.length]} />}
      </Modal>
    </LandingSection>
  );
};

export default ResidenciesList;
