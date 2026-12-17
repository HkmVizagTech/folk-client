import React, { useEffect, useState } from 'react'
import { Button, Field, Input, Modal, Select, Switch, Textarea } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import ImageSlot from '../../site-content/ImageSlot'

const AMENITIES = ['Sattvic vegetarian food', 'Purified drinking water', '24-hour water facility', 'Geysers in all bathrooms', 'In-built wardrobes in all rooms', 'Sufficient place to dry clothes', 'Maintenance and bills managed by professionals', 'No-smoke, no-drink environment']

const BLANK = { kind: 'residency', name: '', address: '', mapUrl: '', coverImage: '', about: '', gallery: [], rentFrom: '', sharing: '', forWhom: '', contactPhone: '', amenities: [], timezone: 'Asia/Kolkata', active: true, checkinOpensMin: '', checkinClosesMin: '', geoMode: 'off', lat: '', lng: '', radiusM: '150', requireOtp: false }

/** Admin: create or edit a residency. The QR address is generated on create and never changes. */
const ResidencyFormModal = ({ open, residency, busy, error, onClose, onSave }) => {
  const [f, setF] = useState(BLANK)
  useEffect(() => {
    if (!open) return
    const g = residency?.geo
    setF(residency ? {
      ...BLANK, ...residency, gallery: Array.isArray(residency.gallery) ? residency.gallery : [], amenities: Array.isArray(residency.amenities) ? residency.amenities : [], rentFrom: residency.rentFrom ?? '', checkinOpensMin: residency.checkinOpensMin ?? '', checkinClosesMin: residency.checkinClosesMin ?? '',
      geoMode: residency.geoMode || 'off', requireOtp: residency.requireOtp === true,
      lat: g ? String(g.lat) : '', lng: g ? String(g.lng) : '', radiusM: g ? String(g.radiusM) : '150',
    } : BLANK)
  }, [open, residency])
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))
  const [locating, setLocating] = useState(false)
  const [custom, setCustom] = useState('')
  const addCustom = () => {
    const v = custom.trim()
    if (v && !f.amenities.includes(v)) setF((x) => ({ ...x, amenities: [...x.amenities, v] }))
    setCustom('')
  }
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
    requireOtp: f.requireOtp, kind: f.kind, name: f.name, address: f.address, mapUrl: f.mapUrl, coverImage: f.coverImage, about: f.about, rentFrom: f.rentFrom === '' ? null : Number(f.rentFrom), sharing: f.sharing, forWhom: f.forWhom, contactPhone: f.contactPhone, amenities: f.amenities, gallery: (f.gallery || []).filter(Boolean), timezone: f.timezone, active: f.active,
    checkinOpensMin: f.checkinOpensMin === '' ? undefined : Number(f.checkinOpensMin),
    checkinClosesMin: f.checkinClosesMin === '' ? undefined : Number(f.checkinClosesMin),
  })
  return (
    <Modal
      open={open} onClose={onClose} title={`${residency ? 'Edit' : 'New'} ${f.kind === 'classroom' ? 'class room' : 'residency'}`}
      description={residency ? undefined : 'A permanent attendance QR is created for it.'}
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button loading={busy} disabled={f.name.trim().length < 2} onClick={() => onSave(payload())}>{residency ? 'Save' : 'Create'}</Button></>}
    >
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Type" hint={f.kind === 'classroom' ? 'Only the weekly FOLK class meets here. Nobody stays, so there is no rent.' : 'People live here and pay rent, and the weekly FOLK class meets here.'}>
          <Select value={f.kind} onChange={set('kind')}>
            <option value="residency">FOLK residency</option>
            <option value="classroom">FOLK class room</option>
          </Select>
        </Field>
        <Field label="Name"><Input value={f.name} onChange={set('name')} maxLength={80} placeholder="FOLK Residency, MVP Colony" /></Field>
        <Field label="Address"><Input value={f.address} onChange={set('address')} maxLength={200} /></Field>
        <Field label="Photo (shown on the website)" hint="A picture of the centre or a class. Optional."><ImageSlot value={f.coverImage} onChange={(v) => setF((x) => ({ ...x, coverImage: v }))} label="photo" /></Field>
        <fieldset className="space-y-3 rounded-xl border border-line px-4 py-3">
          <legend className="px-1 text-[13px] font-semibold text-ink">{f.kind === 'classroom' ? 'Contact (shown on the website)' : 'Stay details (shown on the website)'}</legend>
          {f.kind !== 'classroom' && <Field label="Who it is for"><Input value={f.forWhom} onChange={set('forWhom')} maxLength={80} placeholder="e.g. Students and working professionals" /></Field>}
          {f.kind !== 'classroom' && <div className="grid grid-cols-2 gap-3">
            <Field label="Rent from (₹ / month)"><Input type="number" min="0" inputMode="numeric" value={f.rentFrom} onChange={set('rentFrom')} placeholder="optional" /></Field>
            <Field label="Room sharing"><Input value={f.sharing} onChange={set('sharing')} maxLength={80} placeholder="optional" /></Field>
          </div>}
          <Field label="Contact phone"><Input inputMode="tel" value={f.contactPhone} onChange={set('contactPhone')} maxLength={20} placeholder="+91 98765 43210" /></Field>
          {f.kind !== 'classroom' && <Field label="What is included">
            <div className="flex flex-wrap gap-2">
              {[...new Set([...AMENITIES, ...f.amenities])].map((a) => {
                const on = f.amenities.includes(a)
                return (
                  <button key={a} type="button" aria-pressed={on} onClick={() => setF((x) => ({ ...x, amenities: on ? x.amenities.filter((y) => y !== a) : [...x.amenities, a] }))}
                    className={`min-h-[40px] rounded-full px-4 text-[13.5px] font-semibold transition ${on ? 'bg-navy text-white' : 'bg-ink/[0.06] text-ink hover:bg-ink/10'}`}>{a}</button>
                )
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <Input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={40} placeholder="Add another (e.g. Wi-Fi)" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }} />
              <Button type="button" variant="secondary" onClick={addCustom} disabled={!custom.trim()}>Add</Button>
            </div>
          </Field>}
        </fieldset>
        <Field label={`About this ${f.kind === 'classroom' ? 'class room' : 'residency'}`} hint="Shown when someone opens the card on the website: what the class is like, who it is for, how to find it."><Textarea rows={4} maxLength={800} value={f.about} onChange={set('about')} /></Field>
        <Field label="More photos" hint="Up to 8. Shown as a gallery on the residency's detail view.">
          <div className="space-y-3">
            {(f.gallery || []).map((g, i) => (
              <ImageSlot key={i} value={g} label="photo" onChange={(v) => setF((x) => ({ ...x, gallery: v ? x.gallery.map((y, j) => (j === i ? v : y)) : x.gallery.filter((_, j) => j !== i) }))} />
            ))}
            {(f.gallery || []).length < 8 && (
              <ImageSlot value="" label="gallery photo" onChange={(v) => v && setF((x) => ({ ...x, gallery: [...(x.gallery || []), v] }))} />
            )}
          </div>
        </Field>
        <Field label="Map link (optional)"><Input value={f.mapUrl} onChange={set('mapUrl')} maxLength={300} placeholder="https://maps.google.com/…" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Check-in opens" hint="minutes before class (default 60)"><Input type="number" min="0" max="720" value={f.checkinOpensMin} onChange={set('checkinOpensMin')} /></Field>
          <Field label="Check-in closes" hint="minutes after start. Leave empty: closes at the class end time, or 1 AM if there is none"><Input type="number" min="0" max="720" value={f.checkinClosesMin} onChange={set('checkinClosesMin')} /></Field>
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
