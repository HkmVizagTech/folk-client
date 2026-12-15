import React, { useEffect, useState } from 'react'
import { Button, Field, Input, Modal, Select, Switch } from '../../../components/ui'
import { Alert } from '../../staff-common/components'

const BLANK = { name: '', address: '', mapUrl: '', timezone: 'Asia/Kolkata', active: true, checkinOpensMin: '', checkinClosesMin: '', geoMode: 'off', lat: '', lng: '', radiusM: '150', requireOtp: false }

/** Admin: create or edit a residency. The QR address is generated on create and never changes. */
const ResidencyFormModal = ({ open, residency, busy, error, onClose, onSave }) => {
  const [f, setF] = useState(BLANK)
  useEffect(() => {
    if (!open) return
    const g = residency?.geo
    setF(residency ? {
      ...BLANK, ...residency, checkinOpensMin: residency.checkinOpensMin ?? '', checkinClosesMin: residency.checkinClosesMin ?? '',
      geoMode: residency.geoMode || 'off', requireOtp: residency.requireOtp === true,
      lat: g ? String(g.lat) : '', lng: g ? String(g.lng) : '', radiusM: g ? String(g.radiusM) : '150',
    } : BLANK)
  }, [open, residency])
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const [locating, setLocating] = useState(false)
  const useHere = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((s) => ({ ...s, lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) })); setLocating(false) },
      () => setLocating(false), { enableHighAccuracy: true, timeout: 10000 })
  }
  const hasGeo = f.lat !== '' && f.lng !== ''
  const payload = () => ({
    id: residency?.id,
    geoMode: hasGeo ? f.geoMode : 'off',
    geo: hasGeo ? { lat: Number(f.lat), lng: Number(f.lng), radiusM: Number(f.radiusM) } : undefined,
    requireOtp: f.requireOtp, name: f.name, address: f.address, mapUrl: f.mapUrl, timezone: f.timezone, active: f.active,
    checkinOpensMin: f.checkinOpensMin === '' ? undefined : Number(f.checkinOpensMin),
    checkinClosesMin: f.checkinClosesMin === '' ? undefined : Number(f.checkinClosesMin),
  })
  return (
    <Modal
      open={open} onClose={onClose} title={residency ? 'Edit residency' : 'New residency'}
      description={residency ? undefined : 'A permanent attendance QR is created for it.'}
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button loading={busy} disabled={f.name.trim().length < 2} onClick={() => onSave(payload())}>{residency ? 'Save' : 'Create'}</Button></>}
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Name"><Input value={f.name} onChange={set('name')} maxLength={80} placeholder="FOLK Residency, MVP Colony" /></Field>
        <Field label="Address"><Input value={f.address} onChange={set('address')} maxLength={200} /></Field>
        <Field label="Map link (optional)"><Input value={f.mapUrl} onChange={set('mapUrl')} maxLength={300} placeholder="https://maps.google.com/…" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Check-in opens" hint="minutes before class (default 60)"><Input type="number" min="0" max="720" value={f.checkinOpensMin} onChange={set('checkinOpensMin')} /></Field>
          <Field label="Check-in closes" hint="minutes after start (default 120)"><Input type="number" min="0" max="720" value={f.checkinClosesMin} onChange={set('checkinClosesMin')} /></Field>
        </div>
        <fieldset className="space-y-3 rounded-xl border border-line px-4 py-3">
          <legend className="px-1 text-[13px] font-semibold text-ink">Extra checks (optional)</legend>
          <Field label="Location check" hint="Confirms people are at the centre when they scan. Flag = still marked, but you can review. Block = refused if far away.">
            <Select value={f.geoMode} onChange={set('geoMode')} disabled={!hasGeo}>
              <option value="off">Off</option>
              <option value="flag">Flag people who are far away</option>
              <option value="block">Block people who are far away</option>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Centre latitude"><Input inputMode="decimal" value={f.lat} onChange={set('lat')} placeholder="17.7231" /></Field>
            <Field label="Centre longitude"><Input inputMode="decimal" value={f.lng} onChange={set('lng')} placeholder="83.3012" /></Field>
          </div>
          <div className="flex items-end gap-3">
            <Field label="Allowed distance (metres)" className="flex-1"><Input type="number" min="20" max="5000" value={f.radiusM} onChange={set('radiusM')} /></Field>
            <Button type="button" variant="secondary" loading={locating} onClick={useHere}>Use my location</Button>
          </div>
          <label className="flex items-center justify-between gap-3 pt-1">
            <span><span className="block text-[14px] font-semibold text-ink">WhatsApp code</span><span className="block text-[13px] text-ink-muted">People prove their number with a code before checking in. Stops someone marking a friend present.</span></span>
            <Switch checked={f.requireOtp} onCheckedChange={(v) => setF((s) => ({ ...s, requireOtp: v }))} />
          </label>
        </fieldset>
        <label className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
          <span><span className="block text-[14px] font-semibold text-ink">Taking attendance</span><span className="block text-[13px] text-ink-muted">Turn off to pause the QR.</span></span>
          <Switch checked={f.active} onCheckedChange={(v) => setF((s) => ({ ...s, active: v }))} />
        </label>
      </div>
    </Modal>
  )
}

export default ResidencyFormModal
