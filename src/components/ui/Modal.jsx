import React, { useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export { Field, inputClass, textareaClass } from './Field'

const WIDTH = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl', '2xl': 'sm:max-w-6xl' }

/**
 * Accessible dialog on Radix: bottom sheet on phones, centred panel above sm.
 * Focus trap, Escape, scroll lock and aria wiring come from Radix.
 */
const Modal = ({ open, onClose, title, description, children, footer, size = 'md' }) => {
  // The smooth-scroll library listens to the wheel itself, so Radix's scroll lock alone doesn't stop the page behind.
  useEffect(() => {
    if (!open) return undefined
    window.__lenis?.stop()
    return () => window.__lenis?.start()
  }, [open])
  return (
  <Dialog.Root open={!!open} onOpenChange={(o) => !o && onClose?.()}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[200] bg-ink/40 data-[state=open]:animate-fade-in" />
      <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-4 pointer-events-none">
        <Dialog.Content
          aria-describedby={description ? undefined : undefined}
          className={cn(
            'pointer-events-auto relative w-full bg-white rounded-t-[32px] sm:rounded-[32px] max-h-[92vh] flex flex-col shadow-premium-2xl outline-none',
            'data-[state=open]:animate-sheet-up sm:data-[state=open]:animate-pop-in',
            WIDTH[size] || WIDTH.md,
          )}
        >
          <span aria-hidden="true" className="mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full bg-ink/15 sm:hidden" />
          <div className="shrink-0 px-6 sm:px-8 pt-5 sm:pt-8 pb-2 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Dialog.Title className="font-display font-semibold text-[22px] sm:text-[26px] leading-tight">{title}</Dialog.Title>
              {description && <Dialog.Description className="text-[15px] text-ink-muted mt-1.5">{description}</Dialog.Description>}
            </div>
            <Dialog.Close aria-label="Close" className="-mr-2 -mt-1 h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-full bg-paper-dark text-ink transition-colors hover:bg-saffron-100">
              <X size={20} />
            </Dialog.Close>
          </div>
          <div data-lenis-prevent className="overscroll-contain overflow-y-auto px-6 sm:px-8 py-4 sm:py-5">{children}</div>
          {footer && (
            <div className="shrink-0 px-6 sm:px-8 pt-3 pb-5 flex gap-3 justify-end" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
              {footer}
            </div>
          )}
        </Dialog.Content>
      </div>
    </Dialog.Portal>
  </Dialog.Root>
  )
}

export default Modal
