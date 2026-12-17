import React from 'react'
import { Download, QrCode, ScanLine, Smartphone } from 'lucide-react'
import Panel from './Panel'
import { APP_STORE_URL, PLAY_STORE_URL } from '../lib/appLinks'

const Step = ({ n, icon: Icon, children }) => (
  <li className="flex items-start gap-3">
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-100 text-ink"><Icon size={17} aria-hidden="true" /></span>
    <span className="pt-1.5 text-[14.5px] leading-snug text-ink"><strong className="mr-1">{n}.</strong>{children}</span>
  </li>
)

const StoreButton = ({ href, label, primary }) => (
  <a href={href} target="_blank" rel="noopener noreferrer"
    className={`inline-flex min-h-[54px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[15px] font-semibold transition active:scale-[0.98] ${primary ? 'bg-saffron text-ink' : 'bg-saffron-100 text-ink'}`}>
    <Download size={18} aria-hidden="true" /> {label}
  </a>
)

/**
 * What a normal camera / browser scan of the residency QR shows: attendance is taken inside the Vaikuntham app, so this
 * page sends people to the store. (People who already have the app scan this QR from its Scan button instead.)
 */
const GetAppView = () => {
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
  return (
    <Panel title="Mark attendance in the app" className="relative mt-14 pt-12">
      <img src="/vaikuntham_app_icon.png" alt="Vaikuntham app" width={84} height={84} className="absolute left-1/2 top-0 h-[84px] w-[84px] -translate-x-1/2 -translate-y-1/2 rounded-[1.5rem] border-4 border-white" />
      <p className="text-center text-[14.5px] leading-relaxed text-ink-soft">
        Attendance for FOLK classes is taken in the <strong>Vaikuntham</strong> app. Get the app, sign in once, and scan this QR from inside it. If you are new, your details come from the app and you are marked present straight away.
      </p>
      <div className="mt-5 flex flex-col gap-3">
        {ios
          ? <><StoreButton primary href={APP_STORE_URL} label="Get it on the App Store" /><StoreButton href={PLAY_STORE_URL} label="Get it on Google Play" /></>
          : <><StoreButton primary href={PLAY_STORE_URL} label="Get it on Google Play" /><StoreButton href={APP_STORE_URL} label="Get it on the App Store" /></>}
      </div>
      <div className="mt-6 rounded-2xl bg-sand p-4">
        <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Already have the app?</p>
        <ol className="space-y-3">
          <Step n={1} icon={Smartphone}>Open the Vaikuntham app.</Step>
          <Step n={2} icon={ScanLine}>Tap <strong>Scan</strong>.</Step>
          <Step n={3} icon={QrCode}>Point it at this QR. Your attendance is marked.</Step>
        </ol>
      </div>
    </Panel>
  )
}

/** A short "get the app" card for the pages that say "not now": people still need the app to mark attendance. */
export const AppLinks = () => {
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
  return (
    <div className="mt-4 rounded-[2rem] border border-line bg-white p-5 shadow-premium-sm">
      <div className="flex items-center gap-3.5">
        <img src="/vaikuntham_app_icon.png" alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <p className="text-[16px] font-semibold leading-snug text-ink">Mark attendance in the app</p>
          <p className="text-[13.5px] leading-snug text-ink-muted">Get the Vaikuntham app, sign in once, and scan this QR from inside it.</p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2.5">
        {ios
          ? <><StoreButton primary href={APP_STORE_URL} label="Get it on the App Store" /><StoreButton href={PLAY_STORE_URL} label="Get it on Google Play" /></>
          : <><StoreButton primary href={PLAY_STORE_URL} label="Get it on Google Play" /><StoreButton href={APP_STORE_URL} label="Get it on the App Store" /></>}
      </div>
    </div>
  )
}

export default GetAppView
