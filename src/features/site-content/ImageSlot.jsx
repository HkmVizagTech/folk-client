import React, { useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Button, CropPicker, RATIOS } from '../../components/ui'
import { uploadImage } from '../../lib/uploads'

/**
 * One picture: choose a file, cut it to the shape this slot is shown in, and the public URL is handed back.
 * `ratio` is one of RATIOS (default classic 4:3), so the website never crops it again.
 */
const ImageSlot = ({ value, onChange, label = 'Photo', ratio = 'classic' }) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const shape = RATIOS[ratio] || RATIOS.classic

  const upload = async (blob) => {
    setBusy(true)
    setError('')
    try {
      onChange(await uploadImage(blob, { folder: 'site', maxWidth: 1400 }))
      return true
    } catch (err) {
      setError(err.message || 'Could not upload that picture.')
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink/5" style={{ aspectRatio: String(shape.value) }}>
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={22} className="text-ink-muted" aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <CropPicker aspect={shape.value} label={label} outWidth={1400} onCropped={upload}>
              {({ open }) => (
                <Button type="button" variant="secondary" size="sm" onClick={open} disabled={busy}>
                  {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={15} aria-hidden="true" />}
                  {value ? 'Change' : 'Add'}
                </Button>
              )}
            </CropPicker>
            {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}><Trash2 size={15} aria-hidden="true" /> Remove</Button>}
          </div>
          <p className="mt-1 text-[12px] text-ink-muted">{shape.label}</p>
        </div>
      </div>
      {error && <p role="alert" className="mt-1.5 text-[13px] text-red-600">{error}</p>}
    </div>
  )
}

export default ImageSlot
