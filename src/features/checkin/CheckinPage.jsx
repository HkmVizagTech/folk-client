import React from 'react'
import { Loader2, WifiOff } from 'lucide-react'
import { Button } from '../../components/ui'
import { useCheckin } from './hooks/useCheckin'
import CheckinShell from './components/CheckinShell'
import Panel from './components/Panel'
import PhoneStep from './components/PhoneStep'
import OtpStep from './components/OtpStep'
import ConfirmStep from './components/ConfirmStep'
import KnownStep from './components/KnownStep'
import ProfileForm from './components/ProfileForm'
import DoneView from './components/DoneView'
import UnavailableView from './components/UnavailableView'
import GetAppView, { AppLinks } from './components/GetAppView'

/** The page behind a residency's permanent QR code (/a/<slug>). Public: no login needed. */
const CheckinPage = ({ slug }) => {
  const c = useCheckin(slug)
  const residency = c.ctx?.residency
  const tz = residency?.timezone

  // A normal camera or browser scan sends people to the app (attendance is marked inside it). Guides can still open the
  // old form with ?form=1 to help someone in person.
  const webForm = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('form') === '1'
  const toApp = !webForm && ['phone', 'otp', 'confirm', 'profile'].includes(c.phase)

  let body
  if (toApp) body = <GetAppView />
  else switch (c.phase) {
    case 'loading':
      body = <Panel><div className="flex justify-center py-8 text-navy"><Loader2 className="animate-spin" size={28} aria-label="Loading" /></div></Panel>
      break
    case 'failed':
      body = (
        <Panel icon={WifiOff} tone="saffron" title="Could not load">
          <p className="text-center text-[14px] text-ink-muted">{c.error}</p>
          <Button className="mt-4 w-full" onClick={c.reload}>Try again</Button>
        </Panel>
      )
      break
    case 'unavailable': body = <><UnavailableView ctx={c.ctx} onRefresh={c.reload} />{!webForm && !['NOT_FOUND', 'REPLACED'].includes(c.ctx?.state) && <AppLinks />}</>; break
    case 'known': body = <KnownStep ctx={c.ctx} busy={c.busy} error={c.error} onMark={c.markKnown} onNotMe={c.notMe} />; break
    case 'phone': body = <PhoneStep ctx={c.ctx} busy={c.busy} error={c.error} onSubmit={c.submitPhone} initial={c.phone} />; break
    case 'otp': body = <OtpStep phone={c.phone} devCode={c.otp.devCode} busy={c.busy} error={c.error} onSubmit={c.submitOtp} onResend={c.resendCode} onChangeNumber={c.changeNumber} />; break
    case 'confirm': body = <ConfirmStep masked={c.masked} busy={c.busy} error={c.error} onConfirm={c.confirm} onChangeNumber={c.changeNumber} />; break
    case 'profile': body = <ProfileForm phone={c.phone} guides={c.ctx?.guides} busy={c.busy} error={c.error} onSubmit={c.submitProfile} onChangeNumber={c.changeNumber} />; break
    default: body = <DoneView result={c.result} tz={tz} />
  }

  return <CheckinShell residency={residency}>{body}</CheckinShell>
}

export default CheckinPage
