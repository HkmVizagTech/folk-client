import React, { useEffect, useState } from 'react'
import { Button, Field, Input, Modal, Select } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { inr, monthLabel } from '../../rent/lib/format'

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

/** Record money received for one month's rent. */
const RentPaymentModal = ({ target, busy, error, onClose, onSave }) => {
  const bill = target?.bill
  const [f, setF] = useState({ amount: '', mode: 'cash', date: today(), note: '' })
  useEffect(() => { if (bill) setF({ amount: String(bill.balance), mode: 'cash', date: today(), note: '' }) }, [bill])
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  return (
    <Modal open={!!bill} onClose={onClose} size="sm" title={bill ? `${target.stay.name} · ${monthLabel(bill.month)}` : ''}
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button loading={busy} onClick={() => onSave(f)}>Save payment</Button></>}>
      {bill && (
        <div className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <p className="rounded-2xl bg-saffron-50 p-3 text-[14px] text-ink-soft">Rent {inr(bill.amount)} · paid {inr(bill.paid)} · <strong>{inr(bill.balance)} left</strong></p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount received (₹)"><Input type="number" min="1" max={bill.balance} inputMode="numeric" value={f.amount} onChange={set('amount')} /></Field>
            <Field label="How"><Select value={f.mode} onChange={set('mode')}><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank">Bank transfer</option></Select></Field>
          </div>
          <Field label="Received on"><Input type="date" max={today()} value={f.date} onChange={set('date')} /></Field>
          <Field label="Note (optional)"><Input maxLength={120} value={f.note} onChange={set('note')} placeholder="e.g. GPay ref 1234" /></Field>
          {bill.payments.length > 0 && <p className="text-[13px] text-ink-muted">Earlier: {bill.payments.map((p) => `${inr(p.amount)} on ${p.date}`).join(', ')}</p>}
        </div>
      )}
    </Modal>
  )
}

export default RentPaymentModal
