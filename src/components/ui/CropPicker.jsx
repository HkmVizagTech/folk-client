import React, { useRef, useState } from 'react'
import ImageCropper from './ImageCropper'

/**
 * Choose one or more pictures, then cut each to an exact shape before it is used. Render prop gives `open()` for your
 * own button. `onCropped(blob)` is called once per picture, in order.
 */
const CropPicker = ({ aspect, label, multiple = false, outWidth, onCropped, children }) => {
  const input = useRef(null)
  const [queue, setQueue] = useState([])

  const choose = (e) => {
    const files = [...(e.target.files || [])].filter((f) => f.type.startsWith('image/'))
    e.target.value = ''
    if (files.length) setQueue(files)
  }
  const next = () => setQueue((q) => q.slice(1))
  const done = async (blob) => { const ok = await onCropped(blob); if (ok === false) setQueue([]); else next() }

  return (
    <>
      {children({ open: () => input.current?.click() })}
      <input ref={input} type="file" accept="image/*" multiple={multiple} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={choose} />
      {queue[0] && <ImageCropper key={`${queue[0].name}-${queue.length}`} file={queue[0]} aspect={aspect} label={label} outWidth={outWidth} onCancel={() => setQueue([])} onDone={done} />}
    </>
  )
}

export default CropPicker
