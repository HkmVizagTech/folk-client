import { Ban, Banknote, CheckCircle2, Clock3, CreditCard, ShieldCheck, Users, X } from 'lucide-react'
import { Button } from '../../../components/ui'
import { cn } from '../../../lib/utils'
import { formatLong, inr, plural } from '../../trips/lib/format'
import { statusOf } from '../lib/registration'
import { telHref } from '../lib/content'
import TravellerDetails from './TravellerDetails'
import PayAmountPicker from './PayAmountPicker'

const REG_STATUS = {
  pending: { label: 'Pending confirmation', cls: 'border-saffron/30 bg-saffron-50 text-saffron-dark', icon: Clock3 },
  confirmed: { label: 'Confirmed', cls: 'border-emerald-200 bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
  waitlisted: { label: 'Waitlisted', cls: 'border-navy/20 bg-navy-50 text-navy', icon: Users },
  cancelled: { label: 'Cancelled', cls: 'border-line bg-paper-dark text-ink-muted', icon: Ban },
}

/**
 * The first thing a registered member sees: where they stand (status, what is paid, what is left) in one card.
 * The pay buttons come straight after it, so paying never needs a scroll.
 */
const PayHero = ({ registration, ledger, trip, reservation, onlineAvailable, cashAvailable }) => {
  const { total, paid, balance, settled, part } = ledger
  const meta = REG_STATUS[statusOf(registration)] || REG_STATUS.pending
  const Icon = meta.icon
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0
  const due = trip.balanceDueDate ? formatLong(trip.balanceDueDate) : ''
  const how = [onlineAvailable && 'online', cashAvailable && 'in cash'].filter(Boolean).join(' or ')
  const tone = settled ? 'border-emerald-200 bg-emerald-50' : 'border-saffron/30 bg-saffron-50'
  const hint = settled ? 'Every rupee is received. See you on the yatra.'
    : part ? `Pay the rest ${how || 'with the yatra team'}${due ? `, by ${due}` : ', before departure'}.`
      : reservation > 0 && reservation < total ? `Reserve your seat with ${inr(reservation)}; the balance can follow later.`
        : 'The yatra team will confirm your seat and arrange payment with you.'
  return (
    <div id="my-booking" className={cn('user-text-box scroll-mt-40 rounded-2xl border p-4', tone)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold', meta.cls)}><Icon size={14} className="shrink-0" /> {meta.label}</span>
        <span className="text-[13px] font-semibold text-ink-muted">{plural(parseInt(registration.seats, 10) || 1, 'seat')}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{settled ? 'Payment' : 'Balance to pay'}</p>
          <p className={cn('text-[34px] font-semibold leading-none tracking-tight', settled ? 'text-emerald-700' : 'text-ink')}>{settled ? 'Paid in full' : inr(balance)}</p>
        </div>
        {settled && <ShieldCheck size={34} className="shrink-0 text-emerald-600" aria-hidden="true" />}
      </div>
      {total > 0 && (
        <div className="mt-3 space-y-1.5">
          <div className="h-2.5 overflow-hidden rounded-full bg-white" role="img" aria-label={`${pct}% paid`}>
            <div className={cn('h-full rounded-full', settled ? 'bg-emerald-500' : 'bg-saffron')} style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[13.5px] text-ink-muted">Paid <span className="font-semibold text-emerald-700">{inr(paid)}</span> of <span className="font-semibold text-ink">{inr(total)}</span></p>
        </div>
      )}
      <p className="user-text mt-2 text-[13px] leading-snug text-ink-muted">{hint}</p>
    </div>
  )
}

/** The signed-in devotee's booking: status, payment, travel details and the actions that apply. */
const RegistrationSummary = ({
  registration, trip, ledger, reservation, onlineAvailable, cashAvailable, blockedReason,
  payingExisting, onPayExisting, onBookMore, cancelling, onCancel,
}) => {
  const status = statusOf(registration)
  const live = status === 'pending' || status === 'confirmed'
  const balance = ledger.balance
  const next = ledger.paid < reservation ? reservation - ledger.paid : balance
  return (
    <div className="space-y-3">
      <PayHero registration={registration} ledger={ledger} trip={trip} reservation={reservation} onlineAvailable={onlineAvailable} cashAvailable={cashAvailable} />

      {live && balance > 0 && onlineAvailable && (
        <PayAmountPicker paid={ledger.paid} balance={balance} reservation={reservation} busy={payingExisting} onPay={(amount, full) => onPayExisting(full, amount)} />
      )}
      {live && balance > 0 && cashAvailable && (
        <p className="user-text flex items-start gap-2 rounded-xl bg-paper p-3 text-[13.5px] leading-snug text-ink-muted">
          <Banknote size={16} className="mt-0.5 shrink-0 text-emerald-600" />
          <span>Prefer cash? Hand {inr(ledger.paid > 0 ? balance : next)} to the yatra team at the FOLK office and they will record it.
            {trip.contactPhone && <> Call <a href={telHref(trip.contactPhone)} className="font-semibold text-ink underline">{trip.contactPhone}</a>.</>}</span>
        </p>
      )}

      <TravellerDetails registration={registration} tripTitle={trip.title} />

      {status === 'pending' && (
        <>
          {balance > 0 && !blockedReason && ledger.paid === 0 && (
            <Button variant="dark" size="lg" className="w-full" onClick={onBookMore}><CreditCard size={17} /> Book more seats</Button>
          )}
          {ledger.paid === 0 && (
            <Button variant="ghost" className="w-full text-red-600 hover:bg-red-50 hover:text-red-700" onClick={onCancel} loading={cancelling}>
              {!cancelling && <X size={16} />}
              {cancelling ? 'Cancelling…' : 'Cancel registration'}
            </Button>
          )}
          {ledger.paid > 0 && <p className="text-center text-[13px] text-ink-muted">Paid seats are changed by the yatra team. Message them to cancel or change.</p>}
        </>
      )}

      {registration.staffNotes && (
        <p className="user-text rounded-xl bg-paper p-3 text-[14px] italic leading-relaxed text-ink-muted">&ldquo;{registration.staffNotes}&rdquo;</p>
      )}
    </div>
  )
}

export default RegistrationSummary
