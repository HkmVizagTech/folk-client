import React, { useEffect, useState } from 'react'
import { todayIST } from '../../../lib/dates'
import { Button, Field, Input, Modal, Textarea } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { classWhen } from '../lib/format'

/** One dialog for the schedule exceptions: cancel a class, move it, restore it, or add an extra class. */
const COPY = {
  cancel: { title: 'Cancel this class', button: 'Cancel class', note: 'Shown to people who scan the QR (optional)', variant: 'danger' },
  restore: { title: 'Restore this class', button: 'Restore class' },
  move: { title: 'Move this class', button: 'Move class', note: 'Reason shown on the QR (optional)' },
  add: { title: 'Add a one-off class', button: 'Add class', note: 'Shown to people who scan the QR (optional)' },
}

const ClassActionModal = ({ action, cls, tz, busy, error, onClose, onSubmit }) => {
  const [f, setF] = useState({ note: '', date: '', time: '17:30', endTime: '', title: '' })
  useEffect(() => { if (action) setF({ note: '', date: '', time: '17:30', endTime: '', title: '' }) }, [action, cls])
  if (!action) return null
  const c = COPY[action]
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const needsWhen = action === 'move' || action === 'add'

  return (
    <Modal
      open onClose={onClose} title={c.title} size="sm"
      description={cls ? classWhen(cls, tz) : undefined}
      footer={<><Button variant="ghost" onClick={onClose}>Back</Button><Button variant={c.variant || 'primary'} loading={busy} disabled={needsWhen && (!f.date || !f.time)} onClick={() => onSubmit(f)}>{c.button}</Button></>}
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        {action === 'restore' && <p className="text-[14px] text-ink-soft">The QR will take attendance for this class again.</p>}
        {needsWhen && (
          <div className="grid grid-cols-2 gap-3">
            <Field label={action === 'move' ? 'New date' : 'Date'}><Input type="date" min={todayIST()} value={f.date} onChange={set('date')} /></Field>
            <Field label={action === 'move' ? 'New start' : 'Starts'}><Input type="time" value={f.time} onChange={set('time')} /></Field>
            {action === 'add' && <>
              <Field label="Ends (optional)"><Input type="time" value={f.endTime} onChange={set('endTime')} /></Field>
              <Field label="Name (optional)"><Input value={f.title} onChange={set('title')} maxLength={80} placeholder="Special talk" /></Field>
            </>}
          </div>
        )}
        {c.note && <Field label="Note"><Textarea className="min-h-[80px]" value={f.note} onChange={set('note')} maxLength={300} placeholder="e.g. Janmashtami celebrations" /></Field>}
      </div>
    </Modal>
  )
}

export default ClassActionModal
