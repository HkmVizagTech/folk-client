import React from 'react'
import { Banknote, CheckCircle2, Undo2 } from 'lucide-react'
import Modal from '../../../../components/ui/Modal'
import Button from '../../../../components/ui/Button'
import { Field, Input } from '../../../../components/ui/Field'
import { formatINR, toNumber } from '../../lib/format'
import { OFFLINE_METHODS } from '../../../trips/lib/ledger'
import { cn } from '../../../../lib/utils'
import Alert from '../Alert'

/** Staff attestation of cash received. `cash` is the object returned by useCashRecording. */
export const RecordCashDialog = ({ cash }) => {
  const reg = cash.recordTarget
  const amount = toNumber(cash.draft)
  const due = reg ? toNumber(reg.amountDue) : 0

  return (
    <Modal
      open={!!reg}
      onClose={cash.cancelRecord}
      size="sm"
      title="Record a payment received"
      footer={(
        <>
          <Button variant="secondary" onClick={cash.cancelRecord} disabled={cash.saving}>Cancel</Button>
          <Button onClick={cash.confirmRecord} disabled={!(amount > 0)} loading={cash.saving}>
            {!cash.saving && <CheckCircle2 size={16} />} Record {formatINR(amount)}
          </Button>
        </>
      )}
    >
      {reg && (
        <div className="space-y-4">
          <p className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-muted user-text">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Banknote size={18} /></span>
            <span>
              Confirming that <strong className="text-ink">{reg.userName || 'this devotee'}</strong> paid you for{' '}
              <strong className="text-ink">{reg.tripTitle || 'this trip'}</strong> outside the website (PhonePe, bank or cash). Each payment is kept as its own line with the date and reference.
            </span>
          </p>
          <div>
            <p className="mb-1.5 text-[14px] font-semibold text-ink">Paid through</p>
            <div className="flex flex-wrap gap-2">
              {OFFLINE_METHODS.map((m) => (
                <button key={m.id} type="button" aria-pressed={cash.method === m.id} onClick={() => cash.setMethod(m.id)}
                  className={cn('min-h-[44px] whitespace-nowrap rounded-full border px-4 text-[14px] font-semibold transition-colors', cash.method === m.id ? 'border-saffron bg-saffron-50 text-ink' : 'border-line bg-white text-ink-muted hover:bg-paper-dark')}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <Field label="Amount received now (₹)" hint={`Fee ${formatINR(reg.amountDue)} · balance ${formatINR(Math.max(0, due - (reg.cashCollected === true ? (toNumber(reg.cashAmount) || due) : 0)))} (online payments are counted separately)`}>
            <Input type="number" min={0} step="1" inputMode="numeric" value={cash.draft} onChange={(e) => cash.setDraft(e.target.value)} />
          </Field>
          <Field label={cash.method === 'cash' ? 'Reference (optional)' : 'UTR / transaction id'} hint={cash.method === 'cash' ? 'A receipt number, if you gave one' : 'From the PhonePe or bank confirmation, so this payment can be matched later'}>
            <Input value={cash.ref} onChange={(e) => cash.setRef(e.target.value.slice(0, 60))} autoComplete="off" placeholder={cash.method === 'cash' ? '' : 'e.g. 612345678901'} />
          </Field>
          <Field label="Date paid">
            <Input type="date" value={cash.paidOn} max={new Date().toISOString().slice(0, 10)} onChange={(e) => cash.setPaidOn(e.target.value)} />
          </Field>
          {amount > due && (
            <Alert tone="warning">That is more than the {formatINR(due)} fee. Check what you counted.</Alert>
          )}
          {cash.error && <Alert>{cash.error}</Alert>}
        </div>
      )}
    </Modal>
  )
}

/** Mis-tap recovery for a recorded cash payment. */
export const UndoCashDialog = ({ cash }) => {
  const reg = cash.undoTarget
  return (
    <Modal
      open={!!reg}
      onClose={cash.cancelUndo}
      size="sm"
      title="Undo this payment record?"
      footer={(
        <>
          <Button variant="secondary" onClick={cash.cancelUndo} disabled={cash.saving}>Keep it</Button>
          <Button variant="danger" onClick={cash.confirmUndo} loading={cash.saving}>
            {!cash.saving && <Undo2 size={16} />} Undo record
          </Button>
        </>
      )}
    >
      {reg && (
        <div className="space-y-4">
          <p className="text-[15px] leading-relaxed text-ink-muted user-text">
            The latest payment entry of{' '}
            <strong className="text-ink">{formatINR(Array.isArray(reg.cashLog) && reg.cashLog.length ? reg.cashLog[reg.cashLog.length - 1].amount : (reg.cashAmount ?? reg.amountDue))}</strong>{' '}
            from <strong className="text-ink">{reg.userName || 'this devotee'}</strong> comes straight back out of the Collected total. Earlier payments stay recorded.
            Only do this if the money was never actually received.
          </p>
          {cash.error && <Alert>{cash.error}</Alert>}
        </div>
      )}
    </Modal>
  )
}
