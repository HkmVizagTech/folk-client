import React, { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui'
import { uploadImage } from '../../lib/uploads'

/** One picture: choose a file, it is compressed and uploaded, and the public URL is handed back. */
const ImageSlot = ({ value, onChange, label = 'Photo' }) => {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      onChange(await uploadImage(file, { folder: 'site', maxWidth: 1400 }))
    } catch (err) {
      setError(err.message || 'Could not upload that picture.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink/5">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={22} className="text-ink-muted" aria-hidden="true" />}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={15} aria-hidden="true" />}
            {value ? `Change ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`}
          </Button>
          {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}><Trash2 size={15} aria-hidden="true" /> Remove</Button>}
        </div>
        <input ref={input} type="file" accept="image/*" className="sr-only" onChange={pick} aria-label={label} />
      </div>
      {error && <p role="alert" className="mt-1.5 text-[13px] text-red-600">{error}</p>}
    </div>
  )
}

export default ImageSlot
