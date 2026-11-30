import React from 'react'
import { Button, Field, Input, Modal, Select, Textarea } from '../../../components/ui'
import { DAYS } from '../lib/schedule'

const ProgramFormModal = ({ open, editing, form, onChange, onSubmit, onClose, saving, error }) => {
  const bind = (name) => ({ value: form[name] ?? '', onChange: (e) => onChange(name, e.target.value) })
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit program' : 'Add a weekly program'}
      description="Repeats every week. Members and visitors see it on the schedule."
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="program-form" loading={saving}>{editing ? 'Save changes' : 'Add program'}</Button></>}
    >
      <form id="program-form" onSubmit={onSubmit} className="space-y-4">
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-[14px] text-red-700">{error}</p>}
        <Field label="Title"><Input required maxLength={80} placeholder="e.g. Sunday Feast" {...bind('title')} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Day"><Select value={form.day} onChange={(e) => onChange('day', Number(e.target.value))}>{DAYS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></Field>
          <Field label="Starts"><Input required type="time" {...bind('time')} /></Field>
          <Field label="Ends (optional)"><Input type="time" {...bind('endTime')} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Where (optional)"><Input maxLength={120} placeholder="e.g. Temple hall" {...bind('location')} /></Field>
          <Field label="Led by (optional)"><Input maxLength={80} placeholder="e.g. Prabhu name" {...bind('host')} /></Field>
        </div>
        <Field label="About (optional)"><Textarea maxLength={400} rows={3} placeholder="One or two lines on what happens." {...bind('description')} /></Field>
        <label className="flex items-center gap-3 text-[14px] font-semibold text-ink">
          <input type="checkbox" checked={form.active !== false} onChange={(e) => onChange('active', e.target.checked)} className="h-5 w-5 rounded border-line accent-navy" />
          Show on the schedule
        </label>
      </form>
    </Modal>
  )
}

export default ProgramFormModal
