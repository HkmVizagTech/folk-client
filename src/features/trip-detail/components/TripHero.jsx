import { useMemo } from 'react'
import { ArrowLeft, Calendar, Compass, Map as MapIcon, MapPin, Ticket } from 'lucide-react'
import { useCountdown } from '../../landing/hooks/useCountdown'
import Photo from '../../trips/components/Photo'
import StatusPill from '../../trips/components/StatusPill'
import { useHeroIntro } from '../../trips/hooks/useHeroIntro'
import { formatDateRange, inr, plural } from '../../trips/lib/format'
import { surfaceFor } from '../../trips/lib/locations'

const Digit = ({ value, label }) => (
  <div className="text-center">
    <div className="text-[clamp(1.7rem,3.6vw,2.6rem)] font-semibold leading-none tabular-nums tracking-tight text-ink">{String(value).padStart(2, '0')}</div>
    <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">{label}</div>
  </div>
)

const Colon = () => <span className="pt-0.5 text-[clamp(1.4rem,3vw,2.2rem)] font-light text-ink/25" aria-hidden="true">:</span>

const Countdown = ({ target }) => {
  const c = useCountdown(target)
  if (!c || c.done) return null
  return (
    <div className="flex items-start gap-3 sm:gap-4" role="timer" aria-label="Time until departure">
      <Digit value={c.days} label="Days" /><Colon />
      <Digit value={c.hours} label="Hours" /><Colon />
      <Digit value={c.minutes} label="Min" /><Colon />
      <Digit value={c.seconds} label="Sec" />
    </div>
  )
}

const Fact = ({ icon: Icon, label, children }) => (
  <div className="user-text-box flex min-w-0 items-center gap-3">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-navy"><Icon size={17} aria-hidden="true" /></span>
    <div className="min-w-0">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</p>
      <p className="user-text text-[14.5px] font-semibold leading-snug text-ink">{children}</p>
    </div>
  </div>
)

/** Top of a yatra: title and live countdown beside the poster, with the four facts that decide a booking. */
const TripHero = ({ trip, status, pricing, placeCount, registrationClosed, onBack, publicView }) => {
  const ref = useHeroIntro()
  const { price, hasOffer, originalPrice } = pricing
  const target = useMemo(() => (trip.startDate ? Date.parse(`${trip.startDate}T06:00:00+05:30`) : null), [trip.startDate])
  const upcoming = status === 'upcoming' || status === 'ongoing'

  return (
    <section ref={ref} className={`hero-light relative isolate overflow-hidden ${publicView ? 'pt-24 sm:pt-28' : 'pt-8 sm:pt-10'}`}>
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8">
        <button
          data-hero type="button" onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink transition-colors hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <ArrowLeft size={16} aria-hidden="true" /> All yatras
        </button>

        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="user-text-box lg:col-span-6">
            <div data-hero className="flex flex-wrap items-center gap-2">
              <StatusPill status={status} />
              {trip.durationLabel && (
                <span className="user-text inline-flex h-7 max-w-full items-center rounded-full border border-line bg-white px-3 text-[12px] font-semibold text-ink-soft">{trip.durationLabel}</span>
              )}
              {registrationClosed && <span className="inline-flex h-7 items-center rounded-full bg-paper-dark px-3 text-[12px] font-semibold text-ink-soft">Registration closed</span>}
            </div>

            <h1 data-hero className="user-text mt-5 text-[clamp(2.3rem,5.6vw,4.4rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-ink">{trip.title}</h1>
            {trip.subtitle && <p data-hero className="user-text mt-4 max-w-xl text-[17px] leading-[1.7] text-ink-muted">{trip.subtitle}</p>}

            {upcoming && target && (
              <div data-hero className="mt-7">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Departs in</p>
                <Countdown target={target} />
              </div>
            )}

            <div data-hero className="mt-8 grid grid-cols-1 gap-4 border-t border-ink/10 pt-7 xs:grid-cols-2">
              <Fact icon={Calendar} label="When">{formatDateRange(trip.startDate, trip.endDate)}</Fact>
              {trip.location && <Fact icon={MapPin} label="Where">{trip.location}</Fact>}
              {price > 0 && (
                <Fact icon={Ticket} label="From">
                  {inr(price)} / person
                  {hasOffer && <span className="ml-1.5 font-normal text-ink-muted line-through">{inr(originalPrice)}</span>}
                </Fact>
              )}
              {placeCount > 0 && <Fact icon={MapIcon} label="Darshan">{plural(placeCount, 'holy place')}</Fact>}
            </div>
          </div>

          <div data-hero className="lg:col-span-6">
            <div className="mx-auto max-w-[580px] lg:ml-auto">
              <Photo
                src={trip.coverImage}
                alt={trip.title ? `${trip.title} poster` : ''}
                tone={surfaceFor(trip.slug || trip.id)}
                icon={<Compass size={46} strokeWidth={1.5} />}
                eager
                className="aspect-[3/2] w-full rounded-3xl shadow-premium-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TripHero
