import { ArrowRight, Compass } from 'lucide-react'
import { Button } from '../../../../components/ui'
import StatusPill from '../StatusPill'
import { formatDateRange, inr, plural } from '../../lib/format'

const Cell = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</dt>
    <dd className="user-text mt-1 text-[14.5px] font-semibold leading-snug text-ink">{children}</dd>
  </div>
)

/** The next departure as a boarding pass: route, details, a perforated edge and the price to reserve. */
const BoardingPass = ({ trip, seatsLeft, href, onOpen }) => {
  const hasOffer = Number(trip.originalPrice) > Number(trip.price)
  const seats = typeof seatsLeft === 'number' ? (seatsLeft === 0 ? 'Fully booked' : `${plural(seatsLeft, 'seat')} left`) : 'Open seating'
  return (
    <div className="relative rounded-3xl border border-line bg-white shadow-premium-xl">
      <div className="p-5 pb-6 sm:p-7 sm:pb-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-saffron-dark">FOLK Yatra · Boarding pass</p>
          <StatusPill status={(trip.status || 'upcoming').toLowerCase()} />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">From</p>
            <p className="text-[clamp(1.25rem,2.2vw,1.6rem)] font-semibold tracking-tight text-ink">Vizag</p>
          </div>
          <div className="relative flex min-w-[48px] flex-1 items-center" aria-hidden="true">
            <span className="h-px flex-1 border-t border-dashed border-ink/30" />
            <span className="mx-2 flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white"><Compass size={17} /></span>
            <span className="h-px flex-1 border-t border-dashed border-ink/30" />
          </div>
          <div className="min-w-0 text-right">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">To</p>
            <p className="user-text truncate text-[clamp(1.25rem,2.2vw,1.6rem)] font-semibold tracking-tight text-navy">{trip.location || trip.title}</p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-4">
          <Cell label="Departure">{formatDateRange(trip.startDate, trip.endDate)}</Cell>
          <Cell label="Duration">{trip.durationLabel || '—'}</Cell>
          <Cell label="Seats">{seats}</Cell>
        </dl>
      </div>

      {/* Perforation: dashed rule with a notch cut into each side. */}
      <div className="relative" aria-hidden="true">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-paper" style={{ clipPath: 'inset(0 0 0 50%)' }} />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-paper" style={{ clipPath: 'inset(0 50% 0 0)' }} />
        <div className="mx-5 border-t-2 border-dashed border-line" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
        <div>
          {Number(trip.price) > 0 ? (
            <p className="flex items-baseline gap-2">
              <span className="text-[28px] font-semibold leading-none tracking-tight text-ink">{inr(trip.price)}</span>
              {hasOffer && <span className="text-[13px] text-ink-muted line-through">{inr(trip.originalPrice)}</span>}
            </p>
          ) : <p className="text-[16px] font-semibold text-emerald-700">Free / by seva</p>}
          <p className="mt-1 text-[12px] text-ink-muted">per person</p>
          <span
            className="mt-3 block h-7 w-32 opacity-50"
            style={{ backgroundImage: 'repeating-linear-gradient(90deg, #2B1F17 0 2px, transparent 2px 5px, #2B1F17 5px 6px, transparent 6px 10px)' }}
            aria-hidden="true"
          />
        </div>
        <Button asChild size="lg">
          <a href={href} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(trip.slug) }}>
            Reserve your seat <ArrowRight size={17} aria-hidden="true" />
          </a>
        </Button>
      </div>
    </div>
  )
}

export default BoardingPass
