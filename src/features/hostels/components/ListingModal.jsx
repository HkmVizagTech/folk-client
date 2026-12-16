import React from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Button, Field, Input, Modal, Textarea } from '../../../components/ui'
import { readListingImage, MAX_LISTING_IMAGES } from '../lib/hostels'

const ListingModal = ({ dialog, submitting, residencies = [] }) => {
  const { open, editing, form, setForm, close, submit } = dialog
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const images = form.images || []
  const onImages = async (e) => {
    const files = [...(e.target.files || [])].slice(0, MAX_LISTING_IMAGES - images.length)
    e.target.value = ''
    if (!files.length) return
    try {
      const added = await Promise.all(files.map(readListingImage))
      setForm((f) => ({ ...f, images: [...(f.images || []), ...added].slice(0, MAX_LISTING_IMAGES) }))
    } catch (err) {
      alert(err.message)
    }
  }
  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))
  return (
    <Modal
      open={open}
      onClose={close}
      title={editing ? 'Edit listing' : 'New hostel listing'}
      description="Add a room or bed available for youth stays."
      footer={<>
        <Button type="button" variant="secondary" onClick={close} disabled={submitting}>Cancel</Button>
        <Button type="submit" form="listing-form" loading={submitting}>{editing ? 'Save changes' : 'Create listing'}</Button>
      </>}
    >
      <form id="listing-form" onSubmit={submit} className="grid gap-5">
        <Field label="Name"><Input required value={form.name} onChange={set('name')} placeholder="e.g. Dormitory - Block A" /></Field>
        <Field label="Residency" hint="The hostel belongs to one residency. Its devotees and the admin see who stays.">
          <select required value={form.residencyId} onChange={(e) => { const r = residencies.find((x) => x.id === e.target.value); setForm((f) => ({ ...f, residencyId: e.target.value, residencyName: r?.name || '' })) }}
            className="h-12 w-full rounded-2xl bg-paper-dark px-4 text-[15px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron">
            <option value="">Choose a residency</option>
            {residencies.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </Field>
        <Field label="Description"><Textarea rows={3} value={form.description} onChange={set('description')} placeholder="Brief details about the room..." /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Capacity (beds)" hint="Optional"><Input type="number" min={1} value={form.capacity} onChange={set('capacity')} placeholder="e.g. 12" /></Field>
          <Field label="Amenities" hint="Comma-separated"><Input value={form.amenities} onChange={set('amenities')} placeholder="WiFi, AC, Attached bath" /></Field>
        </div>
        <div>
          <p className="mb-1.5 text-[14px] font-semibold text-ink">Photos <span className="font-normal text-ink-muted">(up to {MAX_LISTING_IMAGES})</span></p>
          <div className="flex flex-wrap items-center gap-3">
            {images.map((src, i) => (
              <div key={i} className="relative">
                <img src={src} alt={`Photo ${i + 1}`} className="h-16 w-24 rounded-xl object-cover" />
                <button type="button" onClick={() => removeImage(i)} aria-label={`Remove photo ${i + 1}`} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white"><X size={13} /></button>
              </div>
            ))}
            {images.length < MAX_LISTING_IMAGES && (
              <Button asChild variant="secondary" size="sm" className="cursor-pointer">
                <label><ImagePlus size={17} aria-hidden="true" /> {images.length ? 'Add more' : 'Choose images'}<input type="file" accept="image/*" multiple className="sr-only" onChange={onImages} /></label>
              </Button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default ListingModal
