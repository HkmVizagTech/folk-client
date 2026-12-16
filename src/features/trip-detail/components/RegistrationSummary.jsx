import { Ban, Banknote, CheckCircle2, Clock3, CreditCard, ShieldCheck, Users, X } from 'lucide-react'
import { Button } from '../../../components/ui'
import { cn } from '../../../lib/utils'
import { formatLong, inr, plural } from '../../trips/lib/format'
import { statusOf } from '../lib/registration'
import { telHref } from '../lib/content'
import TravellerDetails from './TravellerDetails'

const REG_STATUS = {
  pending: { label: 'Pending confirmation', cls: 'border-saffron/30 bg-saffron-50 text-saffron-dark', icon: Clock3 },
  confirmed: { label: 'Confirmed', cls: 'border-emerald-200 bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
  waitlisted: { label: 'Waitlisted', cls: 'border-navy/20 bg-navy-50 text-navy', icon: Users },
  cancelled: { label: 'Cancelled', cls: 'border-line bg-paper-dark text-ink-muted', icon: Ban },
}

const StatusCard = ({ registration }) => {
  const meta = REG_STATUS[statusOf(registration)] || REG_STATUS.pending
  const Icon = meta.icon
  return (
    <div className={cn('user-text-box rounded-2xl border p-4', meta.cls)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold"><Icon size={16} className="shrink-0" /> {meta.label}</span>
        <span className="shrink-0 text-[13px] font-semibold opacity-80">{plural(parseInt(registration.seats, 10) || 1, 'seat')}</span>
      </div>
      <p className="user-text mt-2 text-[14px] opacity-80">{inr(registration.amountDue)} due · registered under {registration.userName || 'you'}</p>
    </div>
  )
}

const Money = ({ label, value, strong, tone }) => (
  <div className="flex items-center justify-between gap-3 text-[14px]">
    <span className="text-ink-muted">{label}</span>
    <span className={cn('font-semibold', strong ? 'text-[16px]' : '', tone || 'text-ink')}>{value}</span>
  </div>
)

/** Payment truth: online = verified `payments` docs; cash = what staff recorded. Shows fee, paid and balance. */
const PaymentCard = ({ ledger, trip, onlineAvailable, cashAvailable, reservation }) => {
  const { total, paid, balance, settled, part } = ledger
  const title = settled ? 'Paid in full' : part ? 'Seat reserved' : 'Payment pending'
  const tone = settled ? { box: 'border-emerald-200 bg-emerald-50', chip: 'bg-emerald-600', text: 'text-emerald-800' }
    : part ? { box: 'border-saffron/30 bg-saffron-50', chip: 'bg-saffron', text: 'text-saffron-dark' }
      : { box: 'border-amber-200 bg-amber-50', chip: 'bg-amber-500', text: 'text-amber-800' }
  const Icon = settled ? ShieldCheck : part ? CheckCircle2 : Clock3
  const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0
  const due = trip.balanceDueDate ? formatLong(trip.balanceDueDate) : ''
  const how = [onlineAvailable && 'online', cashAvailable && 'in cash at the FOLK office'].filter(Boolean).join(' or ')

  return (
    <div className={cn('user-text-box rounded-2xl border p-4', tone.box)}>
      <div className="flex items-start gap-3">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white', tone.chip)}><Icon size={18} /></span>
        <div className="min-w-0">
          <p className={cn('user-text text-[15px] font-semibold', tone.text)}>{title}</p>
          <p className="user-text mt-0.5 text-[13.5px] leading-snug text-ink-muted">
            {settled
              ? 'Every rupee is received. See you on the yatra.'
              : part
                ? `Your seat is held with ${inr(paid)}. ${how ? `Pay the balance ${how}` : 'The team will arrange the balance with you'}${due ? `, by ${due}` : ', before departure'}.`
                : reservation > 0 && reservation < total
                  ? `Reserve your seat with ${inr(reservation)}${how ? `, ${how}` : ''}. The balance can follow later.`
                  : 'The yatra team will confirm your seat and arrange payment with you.'}
          </p>
        </div>
      </div>
      {total > 0 && (
        <div className="mt-3.5 space-y-2.5 rounded-xl bg-white/80 p-3.5">
          <div className="h-2 overflow-hidden rounded-full bg-ink/10" role="img" aria-label={`${pct}% paid`}>
            <div className={cn('h-full rounded-full', settled ? 'bg-emerald-500' : 'bg-saffron')} style={{ width: `${pct}%` }} />
          </div>
          <Money label="Total fee" value={inr(total)} />
          <Money label="Paid so far" value={inr(paid)} tone="text-emerald-700" />
          <div className="border-t border-line pt-2.5"><Money label="Balance" value={inr(balance)} strong tone={balance > 0 ? 'text-saffron-dark' : 'text-emerald-700'} /></div>
        </div>
      )}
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
  // Mirrors the server: first payment is the reservation, after that the whole balance.
  const next = ledger.paid < reservation ? reservation - ledger.paid : balance
  const showFull = next < balance
  return (
    <div className="space-y-3">
      <StatusCard registration={registration} />
      <PaymentCard ledger={ledger} trip={trip} onlineAvailable={onlineAvailable} cashAvailable={cashAvailable} reservation={reservation} />

      {live && balance > 0 && onlineAvailable && (
        <div className="space-y-2">
          <Button size="lg" className="w-full" onClick={() => onPayExisting(false)} loading={payingExisting}>
            {!payingExisting && <CreditCard size={17} />}
            {payingExisting ? 'Opening payment…' : ledger.paid > 0 ? `Pay balance ${inr(next)} online` : `Pay ${inr(next)} online`}
          </Button>
          {showFull && (
            <Button variant="secondary" className="w-full" onClick={() => onPayExisting(true)} disabled={payingExisting}>
              Pay the full {inr(balance)} now
            </Button>
          )}
        </div>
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
