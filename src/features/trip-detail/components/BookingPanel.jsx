import { Banknote, Calendar, Clock, CreditCard, MapPin, UserCheck, Users } from 'lucide-react'
import { Badge, Card, ProgressBar } from '../../../components/ui'
import { cn } from '../../../lib/utils'
import { formatLong, inr } from '../../trips/lib/format'

/**
 * Compound booking card:
 *   <BookingPanel><BookingPanel.Price/><BookingPanel.Body><BookingPanel.Facts/>…</BookingPanel.Body></BookingPanel>
 */
const BookingPanel = ({ className, ...p }) => (
  <Card padded={false} className={cn('user-text-box overflow-hidden rounded-3xl shadow-premium-xl', className)} {...p} />
)

/** The loudest piece of information on the page: the fee, any saving, and what to pay now. All from the trip the admin set up. */
const Price = ({ pricing, modes, dueDate }) => {
  const { price, hasOffer, originalPrice, advance } = pricing
  const saving = hasOffer ? originalPrice - price : 0
  const balance = advance > 0 ? Math.max(0, price - advance) : 0
  return (
    <div className="user-text-box space-y-4 px-5 pb-1 pt-6 sm:px-7 sm:pt-7">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">{price > 0 ? 'Price per person' : 'Contribution'}</p>
        {pricing.tiers?.length > 1 ? (
          <ul className="mt-2 space-y-2">
            {pricing.tiers.map((t) => (
              <li key={t.id} className="flex items-baseline justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
                <span className="text-[14px] font-semibold text-ink">{t.label}</span>
                <span className="whitespace-nowrap text-[24px] font-semibold leading-none text-ink">{inr(t.price)}</span>
              </li>
            ))}
          </ul>
        ) : price > 0 ? (
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-[40px] font-semibold leading-none tracking-tight text-ink">{inr(price)}</span>
            {hasOffer && <span className="text-[17px] text-ink-muted line-through">{inr(originalPrice)}</span>}
            {saving > 0 && <span className="rounded-full bg-sage px-2.5 py-1 text-[12px] font-bold text-emerald-800">Save {inr(saving)}</span>}
          </p>
        ) : (
          <p className="mt-1.5 text-[30px] font-semibold leading-none text-emerald-700">By seva</p>
        )}
        {price <= 0 && <p className="mt-1.5 text-[13px] text-ink-muted">No fixed fee</p>}
      </div>

      {advance > 0 && price > 0 && (
        <div className="rounded-3xl bg-saffron-100 p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-saffron-dark">Reserve your seat with</p>
          <p className="mt-1 text-[22px] font-semibold leading-none text-ink">{inr(advance)} <span className="text-[13px] font-medium text-ink/60">per person</span></p>
          {balance > 0 && <p className="mt-1.5 text-[13px] text-ink/70">Balance {inr(balance)} per person, paid later{dueDate ? ` (by ${formatLong(dueDate)})` : ' before departure'}, online or in cash.</p>}
        </div>
      )}

      {(modes.onlineAvailable || modes.cashAvailable) && (
        <div className="flex flex-wrap gap-2">
          {modes.onlineAvailable && <Badge tone="saffron"><CreditCard size={13} /> UPI · card · net-banking</Badge>}
          {modes.cashAvailable && <Badge tone="success"><Banknote size={13} /> Cash at office</Badge>}
        </div>
      )}
    </div>
  )
}

const Body = ({ className, ...p }) => <div className={cn('space-y-5 p-5 sm:p-7', className)} {...p} />

const TONES = ['bg-saffron-100', 'bg-blush', 'bg-sage', 'bg-marigold-light/55']

const Fact = ({ icon: Icon, label, children, tone, wide, valueTone }) => (
  <div className={cn('user-text-box flex min-w-0 items-center gap-3 rounded-3xl p-3.5', tone, wide && 'col-span-2')}>
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-navy"><Icon size={17} aria-hidden="true" /></span>
    <div className="min-w-0">
      <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/60">{label}</dt>
      <dd className={cn('user-text text-[14.5px] font-semibold leading-snug text-ink', valueTone)}>{children}</dd>
    </div>
  </div>
)

/** Dates, length, place, who it is for and seats: every line is a field of the trip. */
const Facts = ({ trip, dateRange, seatsLeft, capacity }) => {
  const rows = [
    { icon: Calendar, label: 'Dates', node: dateRange, wide: true },
    trip.durationLabel && { icon: Clock, label: 'Duration', node: trip.durationLabel },
    seatsLeft !== null && { icon: Users, label: 'Seats', node: seatsLeft === 0 ? 'Fully booked' : `${seatsLeft} of ${capacity} left`, valueTone: seatsLeft === 0 ? 'text-red-600' : undefined },
    trip.location && { icon: MapPin, label: 'Destination', node: trip.location, wide: true },
    trip.eligibility && { icon: UserCheck, label: 'Open to', node: trip.eligibility, wide: true },
  ].filter(Boolean)
  return (
    <dl className="grid grid-cols-2 gap-2.5">
      {rows.map((r, i) => <Fact key={r.label} icon={r.icon} label={r.label} tone={TONES[i % TONES.length]} wide={r.wide} valueTone={r.valueTone}>{r.node}</Fact>)}
    </dl>
  )
}

const Capacity = ({ taken, capacity, full }) => {
  if (capacity <= 0) return null
  const left = Math.max(0, capacity - taken)
  const filling = !full && (left <= 5 || taken / capacity >= 0.75)
  return (
    <div className="space-y-2">
      <ProgressBar value={taken} max={capacity} tone={full ? 'maroon' : 'saffron'} />
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="text-ink-muted">{taken} of {capacity} booked</span>
        {filling && <span className="rounded-full bg-blush px-2.5 py-0.5 font-bold text-red-700">{left === 1 ? 'Last seat' : `Only ${left} left`}</span>}
      </div>
    </div>
  )
}

BookingPanel.Price = Price
BookingPanel.Body = Body
BookingPanel.Facts = Facts
BookingPanel.Capacity = Capacity

export default BookingPanel
