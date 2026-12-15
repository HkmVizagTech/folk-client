import { useEffect, useRef } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

const nav = 'absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-premium-lg transition hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy'

/** Photo viewer: a white card around the photo, round controls and a thumbnail strip. Radix owns focus, scroll lock and Escape. */
const Lightbox = ({ images, index, title, onClose, onStep }) => {
  const open = index !== null && !!images[index]
  const strip = useRef(null)

  useEffect(() => {
    if (!open) return
    strip.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [open, index])

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[210] bg-ink/70 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[210] flex items-center justify-center p-3 outline-none data-[state=open]:animate-pop-in sm:p-6"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <Dialog.Title className="sr-only">{`Gallery image ${(index ?? 0) + 1} of ${images.length}`}</Dialog.Title>
          {open && (
            <div className="flex max-h-full w-full max-w-4xl flex-col rounded-[2rem] bg-white p-3 shadow-premium-2xl sm:p-4">
              <div className="flex items-center justify-between gap-3 px-2 pb-3 pt-1">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron-dark">From the road</p>
                  <p className="user-text truncate text-[16px] font-semibold text-ink">{title || 'Yatra'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-saffron-100 px-3 py-1.5 text-[13px] font-semibold tabular-nums text-saffron-dark">{index + 1} / {images.length}</span>
                  <Dialog.Close aria-label="Close image" className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.06] text-ink transition hover:bg-ink/10"><X size={20} /></Dialog.Close>
                </div>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-3xl bg-sand">
                <img src={images[index]} alt={`${title || 'Yatra'} photo ${index + 1}`} className="block h-auto max-h-[64vh] w-auto max-w-full object-contain" />
                {images.length > 1 && (
                  <>
                    <button type="button" onClick={() => onStep(-1)} aria-label="Previous image" className={`${nav} left-3`}><ChevronLeft size={22} /></button>
                    <button type="button" onClick={() => onStep(1)} aria-label="Next image" className={`${nav} right-3`}><ChevronRight size={22} /></button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div ref={strip} className="mt-1 flex gap-2.5 overflow-x-auto p-2">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={i === index ? 'true' : undefined}
                      onClick={() => onStep(i - index)}
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-2xl transition sm:h-16 sm:w-16 ${i === index ? 'ring-2 ring-navy ring-offset-2' : 'opacity-60 hover:opacity-100'}`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default Lightbox
