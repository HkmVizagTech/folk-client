import React, { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button, Field, Input, Select } from '../../../components/ui'
import Panel from './Panel'
import { GENDERS, NO_GUIDE, STUDY_YEARS } from '../lib/options'

const EMPTY = { name: '', gender: '', city: '', college: '', studyYear: '', guideId: NO_GUIDE }

/** First visit: the short form. Phone is already known from the previous step. */
const ProfileForm = ({ phone, guides = [], busy, error, onSubmit, onChangeNumber }) => {
  const [f, setF] = useState(EMPTY)
  const [touched, setTouched] = useState(false)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const missing = (k) => touched && !String(f[k]).trim()
  const valid = f.name.trim().length >= 2 && f.gender && f.city.trim() && f.college.trim() && f.studyYear

  const submit = (e) => {
    e.preventDefault()
    setTouched(true)
    if (valid) onSubmit({ ...f, name: f.name.trim(), city: f.city.trim(), college: f.college.trim() })
  }

  return (
    <Panel icon={Sparkles} title="Welcome to FOLK!">
      <p className="mb-4 text-center text-[14px] text-ink-muted">
        We don&apos;t have +91 {phone} yet. Tell us about yourself once and you&apos;re marked present.{' '}
        <button type="button" className="font-semibold text-saffron-dark underline underline-offset-2" onClick={onChangeNumber}>Wrong number?</button>
      </p>
      <form className="space-y-4" onSubmit={submit} noValidate>
        <Field label="Full name" error={missing('name') && 'Please enter your name'}>
          <Input autoComplete="name" value={f.name} onChange={set('name')} maxLength={80} />
        </Field>
        <Field label="Gender" error={missing('gender') && 'Please choose one'}>
          <Select value={f.gender} onChange={set('gender')}>
            <option value="">Select</option>
            {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
          </Select>
        </Field>
        <Field label="City" error={missing('city') && 'Please enter your city'}>
          <Input autoComplete="address-level2" value={f.city} onChange={set('city')} maxLength={60} />
        </Field>
        <Field label="College" error={missing('college') && 'Please enter your college'}>
          <Input value={f.college} onChange={set('college')} maxLength={120} placeholder="College or workplace" />
        </Field>
        <Field label="Year of study" error={missing('studyYear') && 'Please choose one'}>
          <Select value={f.studyYear} onChange={set('studyYear')}>
            <option value="">Select</option>
            {STUDY_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </Select>
        </Field>
        <Field label="Spiritual guide" hint="Your FOLK guide, if you have one.">
          <Select value={f.guideId} onChange={set('guideId')}>
            <option value={NO_GUIDE}>Not yet / not sure</option>
            {guides.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </Select>
        </Field>
        {error && <p className="text-center text-[13px] text-red-600">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Save and mark me present</Button>
      </form>
    </Panel>
  )
}

export default ProfileForm
