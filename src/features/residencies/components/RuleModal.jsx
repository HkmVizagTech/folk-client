import React, { useEffect, useState } from 'react'
import { Button, Field, Input, Modal, Select } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { DAY_NAMES } from '../lib/format'

const BLANK = { title: 'FOLK class', day: 0, time: '17:30', endTime: '' }

/** Add or edit the weekly class day. `rule` null = a new one. */
const RuleModal = ({ open, rule, busy, error, onClose, onSave }) => {
  const [f, setF] = useState(BLANK)
  useEffect(() => { if (open) setF(rule ? { title: rule.title, day: rule.day, time: rule.time, endTime: rule.endTime } : BLANK) }, [open, rule])
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  return (
    <Modal
      open={open} onClose={onClose} title={rule ? 'Change weekly class' : 'Set weekly class'} size="sm"
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button loading={busy} onClick={() => onSave({ ...f, id: rule?.id, day: Number(f.day) })}>Save</Button></>}
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Name"><Input value={f.title} onChange={set('title')} maxLength={80} /></Field>
        <Field label="Day of the week">
          <Select value={f.day} onChange={set('day')}>{DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}</Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts"><Input type="time" value={f.time} onChange={set('time')} /></Field>
          <Field label="Ends (optional)"><Input type="time" value={f.endTime} onChange={set('endTime')} /></Field>
        </div>
      </div>
    </Modal>
  )
}

export default RuleModal
