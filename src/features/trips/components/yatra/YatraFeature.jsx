import { fromPrice, hasTiers } from '../../lib/tiers'
import { useMemo } from 'react'
import { ArrowRight, Calendar, Check, Clock, Compass, MapPin, Train } from 'lucide-react'
import { Button } from '../../../../components/ui'
import { cn } from '../../../../lib/utils'
import Photo from '../Photo'
import StatusPill from '../StatusPill'
import { formatDateRange, inr, plural } from '../../lib/format'
import { normaliseLocations, surfaceFor } from '../../lib/locations'

const Fact = ({ icon: Icon, children }) => (
  <li className="flex items-center gap-3 text-[15px] text-ink-soft">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-100 text-saffron-dark"><Icon size={16} aria-hidden="true" /></span>
    <span className="user-text min-w-0">{children}</span>
  </li>
)

/** One yatra as a large editorial row: photograph on one side, the full story on the other. */
const YatraFeature = ({ trip, seatsLeft, flip, onOpen }) => {
  const status = (trip.status || 'upcoming').toLowerCase()
  const places = useMemo(() => normaliseLocations(trip.locations).map((l) => l.name).filter(Boolean), [trip.locations])
  const highlights = (Array.isArray(trip.highlights) ? trip.highlights : []).map((h) => (typeof h === 'string' ? h : h?.title || h?.text || '')).filter(Boolean).slice(0, 4)
  const href = trip.slug ? `/trip/${encodeURIComponent(trip.slug)}` : undefined
  const capacity = parseInt(trip.capacity, 10) || 0
  const taken = capacity > 0 && typeof seatsLeft === 'number' ? capacity - seatsLeft : null
  const pct = taken !== null ? Math.min(100, Math.round((taken / capacity) * 100)) : null
  const closed = trip.registrationOpen === false && status !== 'completed' && status !== 'cancelled'
  const hasOffer = Number(trip.originalPrice) > Number(trip.price)
  const open = (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpen(trip.slug)
  }

  return (
    <article data-reveal className="group grid overflow-hidden rounded-[2rem] border border-line bg-white transition-shadow duration-300 hover:shadow-premium-xl lg:grid-cols-[58%_42%]">
      <div className={cn('flex min-w-0 flex-col', flip && 'lg:order-2')}>
        <a href={href} onClick={open} tabIndex={-1} aria-hidden="true" className="block">
          <Photo
            src={trip.coverImage}
            alt=""
            tone={surfaceFor(trip.slug || trip.id)}
            icon={<Compass size={46} strokeWidth={1.4} />}
            className="aspect-[16/10] w-full"
            imgClassName="group-hover:scale-[1.03]"
          />
        </a>
        <div className="border-t border-line p-5 sm:p-6">
        {pct !== null && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-[13px] font-semibold text-ink-soft">
              <span>{seatsLeft === 0 ? 'Fully booked' : `${plural(seatsLeft, 'seat')} left`}</span>
              <span className="text-ink-muted">{taken} of {capacity} booked</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-dark" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Seats booked">
              <div className={cn('h-full rounded-full transition-all', pct >= 85 ? 'bg-red-500' : 'bg-navy')} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
          {Number(trip.price) > 0 ? (
            <p className="flex items-baseline gap-2">
              <span className="text-[28px] font-semibold leading-none tracking-tight text-ink">{hasTiers(trip) && <span className="mr-1.5 text-[14px] font-medium text-ink-muted">From</span>}{inr(fromPrice(trip))}</span>
              {hasOffer && <span className="text-[14px] text-ink-muted line-through">{inr(trip.originalPrice)}</span>}
              <span className="text-[12.5px] text-ink-muted">per person</span>
            </p>
          ) : <p className="text-[16px] font-semibold text-emerald-700">Free / by seva</p>}
          <Button asChild>
            <a href={href} onClick={open}>{status === 'completed' ? 'View memories' : 'Reserve your seat'} <ArrowRight size={17} aria-hidden="true" /></a>
          </Button>
        </div>
      </div>
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-6 p-6 sm:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={status} />
          {closed && <span className="inline-flex h-7 items-center rounded-full bg-paper-dark px-3 text-[12px] font-semibold text-ink-soft">Registration closed</span>}
        </div>
        <h3 className="user-text mt-4 text-[clamp(1.4rem,2.3vw,1.9rem)] font-semibold leading-[1.15] tracking-tight text-ink">
          <a href={href} onClick={open} className="outline-none hover:text-navy focus-visible:underline">{trip.title || 'Untitled trip'}</a>
        </h3>
        {trip.subtitle && <p className="user-text mt-3 text-[16px] leading-relaxed text-ink-muted">{trip.subtitle}</p>}

        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Fact icon={Calendar}>{formatDateRange(trip.startDate, trip.endDate)}</Fact>
          {trip.durationLabel && <Fact icon={Clock}>{trip.durationLabel}</Fact>}
          {trip.location && <Fact icon={MapPin}>{trip.location}</Fact>}
          {trip.departFrom && <Fact icon={Train}>Departs from {trip.departFrom}</Fact>}
        </ul>

        {highlights.length > 0 && (
          <div className="mt-6">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-muted">Highlights</p>
            <ul className="mt-3 grid gap-2.5">
              {highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-[15px] leading-snug text-ink-soft">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-leaf-50 text-leaf-dark"><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
                  <span className="user-text min-w-0">{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
        {places.length > 0 && (
          <div className="mt-4">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-muted">Places visited</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {places.slice(0, 6).map((p) => (
                <li key={p} className="user-text rounded-full bg-sage px-3 py-1.5 text-[13px] font-medium text-ink-soft">{p}</li>
              ))}
              {places.length > 6 && <li className="rounded-full bg-paper-dark px-3 py-1.5 text-[13px] font-medium text-ink-muted">+{places.length - 6} more</li>}
            </ul>
          </div>
        )}

      </div>
    </article>
  )
}

export default YatraFeature
