import React, { useEffect, useState } from 'react'
import { Button, Field, Input, Modal } from '../../../components/ui'
import { Alert } from '../../staff-common/components'

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

/** Rent plan for one resident: starting a stay (from a request or a placed member) or changing the plan. */
const StayPlanModal = ({ target, defaultRent, busy, error, onClose, onSave }) => {
  const editing = !!target?.stay
  const [f, setF] = useState({ monthlyRent: '', dueDay: '5', deposit: '', startDate: today(), depositPaid: false })
  useEffect(() => {
    if (!target) return
    const s = target.stay
    setF(s
      ? { monthlyRent: String(s.monthlyRent), dueDay: String(s.dueDay), deposit: s.deposit ? String(s.deposit) : '', startDate: s.startDate, depositPaid: s.depositPaid }
      : { monthlyRent: defaultRent ? String(defaultRent) : '', dueDay: '5', deposit: '', startDate: today(), depositPaid: false })
  }, [target, defaultRent])
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  return (
    <Modal open={!!target} onClose={onClose} size="sm" title={editing ? `Rent plan · ${target.name}` : `Start stay · ${target?.name || ''}`}
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button loading={busy} onClick={() => onSave(f)}>{editing ? 'Save plan' : 'Start stay'}</Button></>}>
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Monthly rent (₹)"><Input type="number" min="1" inputMode="numeric" value={f.monthlyRent} onChange={set('monthlyRent')} /></Field>
          <Field label="Due day (1-28)"><Input type="number" min="1" max="28" inputMode="numeric" value={f.dueDay} onChange={set('dueDay')} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Deposit (₹)" hint="Optional"><Input type="number" min="0" inputMode="numeric" value={f.deposit} onChange={set('deposit')} /></Field>
          {!editing && <Field label="Joined on"><Input type="date" max={today()} value={f.startDate} onChange={set('startDate')} /></Field>}
        </div>
        {Number(f.deposit) > 0 && (
          <label className="flex items-center gap-2 text-[14px] text-ink"><input type="checkbox" checked={f.depositPaid} onChange={(e) => setF((x) => ({ ...x, depositPaid: e.target.checked }))} className="h-4 w-4 accent-saffron" /> Deposit received</label>
        )}
        <p className="text-[13px] text-ink-muted">{editing ? 'A new rent applies from the next bill. Bills already made keep their amount.' : 'A bill is made for each month from the joining month. The member is placed in this residency.'}</p>
      </div>
    </Modal>
  )
}

export default StayPlanModal
