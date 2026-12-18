import React, { useEffect, useState } from 'react'
import { MapPin, Phone, User } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Button, Field, Input, Modal, Select, Switch } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { EMPTY_FORM, LEVELS, formFromDevotee, levelLabel, roleLabel } from '../lib/levels'
import { errorText } from '../lib/errors'
import { isValidIndianPhone, normalizePhone } from '../../../lib/phone'

const IconInput = ({ icon: Icon, ...props }) => (
  <div className="relative">
    <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
    <Input className="pl-10" {...props} />
  </div>
)

/** Mounted only while open, so its form state always starts from the devotee being edited. */
const DevoteeFormModal = ({ devotee, isAdmin, existing = [], onSubmit, onClose }) => {
  const [form, setForm] = useState(devotee ? formFromDevotee(devotee) : EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const [residencies, setResidencies] = useState([])
  const [guides, setGuides] = useState([])
  // An admin chooses from every residency and guide; a guide can move their member to any residency.
  useEffect(() => {
    let live = true
    callApi(isAdmin ? 'listResidencies' : 'listResidencyOptions').then((r) => { if (live && Array.isArray(r)) setResidencies(r) }).catch(() => {})
    if (isAdmin) callApi('listGuides').then((r) => { if (live && Array.isArray(r)) setGuides(r) }).catch(() => {})
    return () => { live = false }
  }, [isAdmin])
  // The error sits at the top of a scrolling form: bring it into view when it appears.
  useEffect(() => { if (error) document.getElementById('devotee-form')?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [error])
  const toggleRun = (id) => setForm((f) => ({ ...f, managedResidencyIds: f.managedResidencyIds.includes(id) ? f.managedResidencyIds.filter((x) => x !== id) : [...f.managedResidencyIds, id] }))
  const runsResidencies = isAdmin && form.role === 'folks_head'

  const submit = async (e) => {
    e.preventDefault()
    if (saving) return
    const name = (form.name || '').trim()
    if (!name) return setError('Please enter a name.')
    if (name.length > 80) return setError('Name is too long. Please keep it under 80 characters.')
    if (!isValidIndianPhone(form.phone)) return setError('Please enter a valid 10-digit mobile number.')
    if ((form.address || '').length > 120) return setError('Address is too long. Please keep it under 120 characters.')
    const phone = normalizePhone(form.phone)
    const dup = existing.find((u) => u.id !== devotee?.id && u.phone && normalizePhone(u.phone) === phone)
    if (dup) return setError(`This phone number already belongs to ${dup.name || 'another member'}.`)
    setSaving(true)
    setError('')
    try {
      await onSubmit(form, guides.find((g) => g.id === form.guideId))
      onClose()
    } catch (err) {
      console.error('Error saving devotee:', err)
      setError(errorText(err, 'Could not save this devotee. Please try again.'))
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={devotee ? 'Edit member' : 'Add new member'}
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="devotee-form" loading={saving}>{devotee ? 'Update member' : 'Save member'}</Button>
      </>}
    >
      <form id="devotee-form" onSubmit={submit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Full name"><IconInput icon={User} required maxLength={80} value={form.name} onChange={set('name')} placeholder="e.g. Rahul Sharma" /></Field>
        <Field label="Phone number"><IconInput icon={Phone} required type="tel" maxLength={20} value={form.phone} onChange={set('phone')} placeholder="e.g. +91 9876543210" /></Field>
        <Field label="Address (town / city)"><IconInput icon={MapPin} maxLength={120} value={form.address} onChange={set('address')} placeholder="e.g. Visakhapatnam" /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Role" hint={isAdmin ? undefined : 'Only an admin can change roles'}>
            {isAdmin ? (
              <Select value={form.role} onChange={set('role')}>
                <option value="devotee">FOLK member</option>
                <option value="folks_head">Devotee</option>
                <option value="admin">Admin</option>
              </Select>
            ) : (
              <Input readOnly disabled value={roleLabel(devotee ? form.role : 'devotee')} />
            )}
          </Field>
          <Field label="Level">
            <Select value={form.level} onChange={set('level')}>
              {/* A devotee still on the old numeric scale would otherwise open a blank select and be re-levelled on save. */}
              {form.level && !LEVELS.includes(form.level) && <option value={form.level}>{levelLabel(form.level)}</option>}
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
          </Field>
        </div>
        {runsResidencies && (
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
            <span><span className="block text-[14px] font-semibold text-ink">Sign in with mobile number</span><span className="block text-[13px] text-ink-muted">They get an SMS code on this number each time they sign in.</span></span>
            <Switch checked={form.phoneLogin !== false} onCheckedChange={(v) => setForm((f) => ({ ...f, phoneLogin: v }))} />
          </label>
        )}
        {runsResidencies ? (
          <Field label="Residencies this devotee runs" hint="They can see these residencies' members and activity, add members, and create events for them.">
            {residencies.length === 0 ? <p className="text-[14px] text-ink-muted">No residencies yet. Create one first.</p> : (
              <ul className="space-y-1.5 rounded-2xl bg-paper p-3">
                {residencies.map((r) => (
                  <li key={r.id}>
                    <label className="flex cursor-pointer items-center gap-3 py-1 text-[14.5px] text-ink">
                      <input type="checkbox" className="h-5 w-5 accent-navy" checked={form.managedResidencyIds.includes(r.id)} onChange={() => toggleRun(r.id)} />
                      {r.name}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </Field>
        ) : residencies.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="FOLK residency" hint={isAdmin ? undefined : 'Change it to transfer this member to another residency'}>
              <Select value={form.residencyId} onChange={set('residencyId')}>
                <option value="">No residency</option>
                {form.residencyId && !residencies.some((r) => r.id === form.residencyId) && <option value={form.residencyId}>Another residency</option>}
                {residencies.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
            {isAdmin && (
              <Field label="Devotee (guide)">
                <Select value={form.guideId} onChange={set('guideId')}>
                  <option value="">Not assigned</option>
                  {guides.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </Select>
              </Field>
            )}
          </div>
        )}
      </form>
    </Modal>
  )
}

export default DevoteeFormModal
