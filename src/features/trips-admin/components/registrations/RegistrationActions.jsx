import React, { useState } from 'react'
import { Ban, Banknote, CheckCircle2, History, Hourglass, MessageSquare, Undo2 } from 'lucide-react'
import Button from '../../../../components/ui/Button'
import { cn } from '../../../../lib/utils'
import PaymentHistoryModal from './PaymentHistoryModal'

/** Status, cash and note controls for one registration (shared by card and table row). */
const RegistrationActions = ({ reg, pay, status, expanded, busy, actions, cash, compact }) => {
  const name = reg.userName || 'registration'
  const who = reg.userName || 'this devotee'
  const [showHistory, setShowHistory] = useState(false)
  return (
    <>
      {/* Cash actions only for a declared-cash seat, or to undo one staff already recorded. */}
      {status !== 'cancelled' && pay.balance > 0 && (
        <Button size="sm" disabled={busy} onClick={() => cash.askRecord(reg)} aria-label={`Record a payment received from ${who}`} className="min-h-[44px] rounded-xl bg-teal-600 hover:bg-teal-700">
          <Banknote size={14} /> {pay.cashDone ? 'Add payment' : 'Record payment'}
        </Button>
      )}
      {pay.cashDone && (
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => cash.askUndo(reg)} aria-label={`Undo the cash record for ${who}`} className="min-h-[44px] rounded-xl text-teal-700">
          <Undo2 size={14} /> Undo last payment
        </Button>
      )}
      <Button size="sm" disabled={busy || status === 'confirmed'} onClick={() => actions.setStatus(reg, 'confirmed')} aria-label={`Confirm ${name}`} title="Confirm" className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700">
        <CheckCircle2 size={14} /> {!compact && 'Confirm'}
      </Button>
      <Button size="sm" variant="secondary" disabled={busy || status === 'waitlisted'} onClick={() => actions.setStatus(reg, 'waitlisted')} aria-label={`Waitlist ${name}`} title="Waitlist" className="min-h-[44px] rounded-xl text-amber-700">
        <Hourglass size={14} /> {!compact && 'Wait'}
      </Button>
      <Button size="sm" variant="secondary" disabled={busy || status === 'cancelled'} onClick={() => actions.setStatus(reg, 'cancelled')} aria-label={`Cancel ${name}`} title="Cancel" className="min-h-[44px] rounded-xl text-red-600">
        <Ban size={14} /> {!compact && 'Cancel'}
      </Button>
      <button
        type="button" onClick={() => setShowHistory(true)} aria-label={`Payment history for ${name}`} title="Payment history"
        className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper-dark text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
      >
        <History size={16} />
        {(pay.entries || []).length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-600 px-1 text-[11px] font-semibold text-white">{pay.entries.length}</span>}
      </button>
      <PaymentHistoryModal reg={showHistory ? reg : null} pay={pay} onClose={() => setShowHistory(false)} />
      <button
        type="button" onClick={() => actions.toggleNote(reg, expanded)} aria-label={`Staff note for ${name}`} aria-expanded={expanded}
        className={cn(
          'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron',
          reg.staffNotes ? 'bg-saffron-50 text-saffron-dark' : 'bg-paper-dark text-ink-muted hover:text-ink',
        )}
      >
        <MessageSquare size={16} />
      </button>
    </>
  )
}

export default RegistrationActions
