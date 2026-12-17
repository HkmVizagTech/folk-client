import React, { useEffect, useState } from 'react'
import { Download, Share, SquarePlus, X } from 'lucide-react'
import { Button, Modal } from '../ui'
import { useInstall } from '../../lib/pwa/install'

const DISMISS_KEY = 'folk_install_dismissed'
const DISMISS_DAYS = 14

/** The "how to install on iPhone" steps, in a small popup. */
export const IosSteps = ({ open, onClose }) => (
  <Modal open={open} onClose={onClose} title="Install FOLK Vizag" size="sm" footer={<Button onClick={onClose}>Got it</Button>}>
    <ol className="space-y-4 text-[15px] text-ink">
      <li className="flex items-start gap-3"><span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-100"><Share size={17} aria-hidden="true" /></span><span>Tap the <strong>Share</strong> button at the bottom of Safari.</span></li>
      <li className="flex items-start gap-3"><span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-100"><SquarePlus size={17} aria-hidden="true" /></span><span>Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</span></li>
    </ol>
  </Modal>
)

/** A button that installs the app (or shows the iPhone steps). Renders nothing when installing is not possible or already done. */
export const InstallButton = ({ className = '', children = 'Install app', variant = 'secondary', size = 'md' }) => {
  const { canInstall, isIos, install } = useInstall()
  const [steps, setSteps] = useState(false)
  if (!canInstall) return null
  const go = () => (isIos ? setSteps(true) : install())
  if (variant === 'tile') {
    // A soft pastel tile for the side menu / More sheet: icon chip, title and one line of help.
    return (
      <>
        <button type="button" onClick={go} className={`group flex w-full items-center gap-3 rounded-2xl bg-saffron-50 p-3 text-left transition hover:bg-saffron-100 active:scale-[0.99] ${className}`}>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-dark transition group-hover:bg-saffron"><Download size={18} aria-hidden="true" /></span>
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-[14px] font-semibold leading-tight text-ink">{children}</span>
            <span className="block whitespace-nowrap text-[12px] leading-tight text-ink-muted">Add to your home screen</span>
          </span>
        </button>
        <IosSteps open={steps} onClose={() => setSteps(false)} />
      </>
    )
  }
  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => (isIos ? setSteps(true) : install())}><Download size={16} aria-hidden="true" /> {children}</Button>
      <IosSteps open={steps} onClose={() => setSteps(false)} />
    </>
  )
}

const dismissedRecently = () => {
  try { const t = Number(localStorage.getItem(DISMISS_KEY)); return t && Date.now() - t < DISMISS_DAYS * 86400000 } catch { return false }
}

/** A dismissible card at the bottom of the screen: "Install FOLK Vizag on your phone". Shown once per two weeks. */
const InstallPrompt = () => {
  const { canInstall, isIos, install } = useInstall()
  const [hidden, setHidden] = useState(true)
  const [steps, setSteps] = useState(false)
  useEffect(() => { setHidden(dismissedRecently()) }, [])
  if (!canInstall || hidden) return <IosSteps open={steps} onClose={() => setSteps(false)} />
  const close = () => { try { localStorage.setItem(DISMISS_KEY, String(Date.now())) } catch { /* private mode */ } setHidden(true) }
  return (
    <>
      <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+76px)] z-[140] mx-auto max-w-md rounded-3xl border border-line bg-white p-4 shadow-soft lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0" role="region" aria-label="Install the app">
        <div className="flex items-center gap-3">
          <img src="/folk_icon_192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold leading-tight text-ink">Install FOLK Vizag</p>
            <p className="text-[13px] leading-snug text-ink-muted">Open it like an app from your home screen.</p>
          </div>
          <Button size="sm" className="shrink-0 whitespace-nowrap" onClick={() => (isIos ? setSteps(true) : install().then((o) => o === 'accepted' && close()))}>Install</Button>
          <button type="button" onClick={close} aria-label="Not now" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-paper"><X size={18} /></button>
        </div>
      </div>
      <IosSteps open={steps} onClose={() => setSteps(false)} />
    </>
  )
}

export default InstallPrompt
