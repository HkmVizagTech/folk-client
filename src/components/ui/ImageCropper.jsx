import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'

/** Standard picture shapes, so every upload on the site is cut to the shape the page shows it in. */
export const RATIOS = {
  landscape: { value: 16 / 10, label: 'Landscape 16:10' },
  wide: { value: 16 / 9, label: 'Wide 16:9' },
  classic: { value: 4 / 3, label: 'Classic 4:3' },
  square: { value: 1, label: 'Square 1:1' },
  portrait: { value: 4 / 5, label: 'Portrait 4:5' },
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/** One framed copy of the crop, at a given width, so people see how it will look on a phone and on a desktop. */
const Preview = ({ src, geom, width, aspect, label }) => {
  if (!geom) return null
  const f = width / geom.stageW
  return (
    <figure className="min-w-0">
      <div className="relative overflow-hidden rounded-2xl bg-paper-dark" style={{ width, height: width / aspect, maxWidth: '100%' }}>
        <img src={src} alt="" draggable={false} className="absolute max-w-none select-none" style={{ width: geom.dispW * f, height: geom.dispH * f, left: geom.x * f, top: geom.y * f }} />
      </div>
      <figcaption className="mt-1.5 text-[12px] text-ink-muted">{label}</figcaption>
    </figure>
  )
}

/**
 * Cut a picture to an exact shape: drag to position, zoom to fit. Hands back a JPEG Blob of exactly that shape, so the
 * website never has to crop it again and faces and text stay where the admin put them.
 */
const ImageCropper = ({ file, aspect = 16 / 10, label, outWidth = 1600, onCancel, onDone }) => {
  const [src, setSrc] = useState('')
  const [nat, setNat] = useState(null)         // natural size of the picture
  const [stageW, setStageW] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [busy, setBusy] = useState(false)
  const stage = useRef(null)
  const drag = useRef(null)

  useEffect(() => {
    if (!file) return undefined
    const url = URL.createObjectURL(file)
    setSrc(url); setNat(null); setZoom(1)
    const img = new Image()
    img.onload = () => setNat({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  useLayoutEffect(() => {
    if (!stage.current) return undefined
    const measure = () => setStageW(stage.current?.clientWidth || 0)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage.current)
    return () => ro.disconnect()
  }, [nat])

  const stageH = stageW / aspect
  const base = nat && stageW ? Math.max(stageW / nat.w, stageH / nat.h) : 1
  const dispW = nat ? nat.w * base * zoom : 0
  const dispH = nat ? nat.h * base * zoom : 0
  const fit = useCallback((x, y, w, h) => ({ x: clamp(x, stageW - w, 0), y: clamp(y, stageH - h, 0) }), [stageW, stageH])

  // Centre the picture when it first appears and keep the frame covered when the width or zoom changes.
  const centred = useRef(false)
  useEffect(() => { centred.current = false }, [file])
  useEffect(() => {
    if (!nat || !stageW) return
    if (!centred.current) { centred.current = true; setPos({ x: (stageW - dispW) / 2, y: (stageH - dispH) / 2 }); return }
    setPos((p) => fit(p.x, p.y, dispW, dispH))
  }, [nat, stageW, dispW, dispH, stageH, fit])

  const changeZoom = (z) => {
    const next = clamp(z, 1, 4)
    if (!nat || !stageW) { setZoom(next); return }
    // Zoom around the middle of the frame.
    const cx = (stageW / 2 - pos.x) / dispW, cy = (stageH / 2 - pos.y) / dispH
    const w = nat.w * base * next, h = nat.h * base * next
    setZoom(next)
    setPos(fit(stageW / 2 - cx * w, stageH / 2 - cy * h, w, h))
  }

  const down = (e) => { e.currentTarget.setPointerCapture?.(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y } }
  const move = (e) => { if (drag.current) setPos(fit(drag.current.x + e.clientX - drag.current.px, drag.current.y + e.clientY - drag.current.py, dispW, dispH)) }
  const up = () => { drag.current = null }
  const key = (e) => {
    const step = 12
    const d = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
    if (d) { e.preventDefault(); setPos((p) => fit(p.x + d[0], p.y + d[1], dispW, dispH)) }
  }

  const save = () => {
    if (!nat || !stageW) return
    setBusy(true)
    const scale = base * zoom
    const sx = -pos.x / scale, sy = -pos.y / scale, sw = stageW / scale, sh = stageH / scale
    const w = Math.min(outWidth, Math.round(sw)), h = Math.round(w / aspect)
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h)
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
      canvas.toBlob((blob) => { setBusy(false); if (blob) onDone(blob) }, 'image/jpeg', 0.86)
    }
    img.src = src
  }

  const geom = nat && stageW ? { stageW, dispW, dispH, x: pos.x, y: pos.y } : null

  return (
    <Modal open={!!file} onClose={onCancel} title="Fit your picture" description={`${(label || 'This picture').replace(/^./, (c) => c.toUpperCase())} is shown exactly like this. Drag to move it and zoom to fit.`}
      footer={<><Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button><Button type="button" onClick={save} loading={busy} disabled={!geom}>Use this picture</Button></>}>
      <div className="grid gap-4">
        <div ref={stage} role="img" aria-label="Crop area. Drag or use the arrow keys to move the picture." tabIndex={0} onKeyDown={key}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          className="relative w-full touch-none overflow-hidden rounded-2xl bg-ink/5 outline-none focus-visible:ring-2 focus-visible:ring-saffron cursor-grab active:cursor-grabbing" style={{ aspectRatio: String(aspect) }}>
          {geom && <img src={src} alt="" draggable={false} className="absolute max-w-none select-none" style={{ width: dispW, height: dispH, left: pos.x, top: pos.y }} />}
          {!geom && <p className="absolute inset-0 flex items-center justify-center text-[14px] text-ink-muted">Opening picture…</p>}
        </div>
        <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" size="icon" aria-label="Zoom out" onClick={() => changeZoom(zoom - 0.25)}><Minus size={16} /></Button>
          <input type="range" min="1" max="4" step="0.05" value={zoom} onChange={(e) => changeZoom(Number(e.target.value))} aria-label="Zoom" className="min-w-0 flex-1 accent-saffron" />
          <Button type="button" variant="secondary" size="icon" aria-label="Zoom in" onClick={() => changeZoom(zoom + 0.25)}><Plus size={16} /></Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Reset" onClick={() => { setZoom(1); centred.current = false; setPos({ x: 0, y: 0 }) }}><RotateCcw size={16} /></Button>
        </div>
        <div className="flex flex-wrap items-end gap-5">
          <Preview src={src} geom={geom} width={110} aspect={aspect} label="On a phone" />
          <Preview src={src} geom={geom} width={190} aspect={aspect} label="On a computer" />
        </div>
      </div>
    </Modal>
  )
}

export default ImageCropper
