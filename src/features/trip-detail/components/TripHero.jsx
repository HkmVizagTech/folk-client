import { useMemo } from 'react'
import { ArrowLeft, Calendar, Compass, Images, Map as MapIcon, MapPin, Ticket, Clock } from 'lucide-react'
import { useCountdown } from '../../landing/hooks/useCountdown'
import Photo from '../../trips/components/Photo'
import StatusPill from '../../trips/components/StatusPill'
import { useHeroIntro } from '../../trips/hooks/useHeroIntro'
import { formatDateRange, inr, plural } from '../../trips/lib/format'
import { surfaceFor } from '../../trips/lib/locations'

const Digit = ({ value, label }) => (
  <div className="rounded-2xl bg-navy-100/70 px-1 py-3 text-center">
    <div className="text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-none tabular-nums tracking-tight text-navy-800">{String(value).padStart(2, '0')}</div>
    <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</div>
  </div>
)

const Countdown = ({ target }) => {
  const c = useCountdown(target)
  if (!c || c.done) return null
  return (
    <div className="rounded-3xl border border-line bg-white p-4 sm:p-5">
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Departs in</p>
      <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Time until departure">
        <Digit value={c.days} label="Days" />
        <Digit value={c.hours} label="Hours" />
        <Digit value={c.minutes} label="Min" />
        <Digit value={c.seconds} label="Sec" />
      </div>
    </div>
  )
}

const TONES = ['bg-saffron-100', 'bg-blush', 'bg-sage', 'bg-marigold-light/55']

const Fact = ({ icon: Icon, label, tone, children }) => (
  <div className={`user-text-box flex min-w-0 items-center gap-3.5 rounded-3xl p-4 sm:p-5 ${tone}`}>
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-navy"><Icon size={18} aria-hidden="true" /></span>
    <div className="min-w-0">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/60">{label}</p>
      <p className="user-text mt-0.5 text-[15px] font-semibold leading-snug text-ink">{children}</p>
    </div>
  </div>
)

// Collage shapes by photo count (the first photo always leads and is the only one on phones).
const SHAPE = {
  1: { grid: 'lg:max-w-5xl', lead: '' },
  2: { grid: 'sm:grid-cols-2', lead: '' },
  3: { grid: 'sm:grid-cols-3 sm:grid-rows-2', lead: 'sm:col-span-2 sm:row-span-2' },
  5: { grid: 'sm:grid-cols-4 sm:grid-rows-2', lead: 'sm:col-span-2 sm:row-span-2' },
}
const shapeFor = (n) => (n >= 5 ? 5 : n >= 3 ? 3 : n)

const Collage = ({ photos, total, title, slug, onOpen }) => {
  const n = shapeFor(photos.length)
  const shown = photos.slice(0, n)
  const shape = SHAPE[n] || SHAPE[1]
  return (
    <div className="relative">
      <div className={`grid gap-3 ${shape.grid}`}>
        {shown.map((src, i) => (
          <button
            key={`${src}-${i}`} type="button" onClick={() => onOpen(i)} aria-label={`Open photo ${i + 1} of ${total}`}
            className={`group relative min-h-0 min-w-0 overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 ${i === 0 ? `aspect-[16/10] ${n > 1 ? 'sm:aspect-auto' : ''} ${shape.lead}` : 'hidden aspect-[16/10] sm:block'}`}
          >
            <Photo
              src={src} alt={i === 0 && title ? `${title} photo` : ''} tone={surfaceFor(`${slug}-${i}`)}
              icon={<Compass size={40} strokeWidth={1.5} />} eager={i === 0}
              className="h-full w-full" imgClassName="group-hover:scale-[1.04]"
            />
          </button>
        ))}
      </div>
      {total > 1 && (
        <button
          type="button" onClick={() => onOpen(0)}
          className="absolute bottom-4 right-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-[13.5px] font-semibold text-ink shadow-premium-xl transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <Images size={16} aria-hidden="true" /> View all {total} photos
        </button>
      )}
    </div>
  )
}

/** Top of a yatra: title and countdown, a Pinterest-style photo collage, then the facts that decide a booking. */
const TripHero = ({ trip, status, pricing, placeCount, registrationClosed, photos, photoCount, onOpenPhoto, onBack, publicView }) => {
  const ref = useHeroIntro()
  const { price, hasOffer, originalPrice } = pricing
  const target = useMemo(() => (trip.startDate ? Date.parse(`${trip.startDate}T06:00:00+05:30`) : null), [trip.startDate])
  const upcoming = status === 'upcoming' || status === 'ongoing'
  const showCountdown = upcoming && target

  const facts = [
    { icon: Calendar, label: 'When', node: formatDateRange(trip.startDate, trip.endDate) },
    trip.location && { icon: MapPin, label: 'Where', node: trip.location },
    price > 0 && {
      icon: Ticket, label: 'From',
      node: <>{inr(price)} / person{hasOffer && <span className="ml-1.5 font-normal text-ink-muted line-through">{inr(originalPrice)}</span>}</>,
    },
    placeCount > 0
      ? { icon: MapIcon, label: 'Darshan', node: plural(placeCount, 'holy place') }
      : trip.durationLabel && { icon: Clock, label: 'Duration', node: trip.durationLabel },
  ].filter(Boolean)

  return (
    <section ref={ref} className={`relative bg-paper ${publicView ? 'pt-24 sm:pt-28' : 'pt-8 sm:pt-10'}`}>
      <div className="mx-auto w-full max-w-[1680px] px-4 pb-8 sm:px-6 sm:pb-12 lg:px-8 2xl:px-12">
        <button
          data-hero type="button" onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink transition-colors hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <ArrowLeft size={16} aria-hidden="true" /> All yatras
        </button>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className={`user-text-box ${showCountdown ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
            <div data-hero className="flex flex-wrap items-center gap-2">
              <StatusPill status={status} />
              {trip.durationLabel && (
                <span className="user-text inline-flex h-7 max-w-full items-center rounded-full border border-line bg-white px-3 text-[12px] font-semibold text-ink-soft">{trip.durationLabel}</span>
              )}
              {registrationClosed && <span className="inline-flex h-7 items-center rounded-full bg-paper-dark px-3 text-[12px] font-semibold text-ink-soft">Registration closed</span>}
            </div>
            <h1 data-hero className="user-text mt-4 text-[clamp(2.1rem,4.6vw,3.8rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">{trip.title}</h1>
            {trip.subtitle && <p data-hero className="user-text mt-3 max-w-2xl text-[17px] leading-[1.7] text-ink-muted">{trip.subtitle}</p>}
          </div>
          {showCountdown && <div data-hero className="lg:col-span-4"><Countdown target={target} /></div>}
        </div>

        <div data-hero className="mt-7">
          <Collage photos={photos} total={photoCount} title={trip.title} slug={trip.slug || trip.id} onOpen={onOpenPhoto} />
        </div>

        {facts.length > 0 && (
          <div data-hero className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${facts.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {facts.map((f, i) => <Fact key={f.label} icon={f.icon} label={f.label} tone={TONES[i % TONES.length]}>{f.node}</Fact>)}
          </div>
        )}
      </div>
    </section>
  )
}

export default TripHero
