import React, { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Button, Field, Input } from '../../../components/ui'
import Panel from './Panel'

/** The centre asks for a WhatsApp code to prove the number is yours. */
const OtpStep = ({ phone, devCode, busy, error, onSubmit, onResend, onChangeNumber }) => {
  const [code, setCode] = useState('')
  return (
    <Panel icon={MessageCircle} title="Enter the code">
      <p className="mb-4 text-center text-[14px] text-ink-muted">
        We sent a 6-digit code on WhatsApp to +91 {phone}.{' '}
        <button type="button" className="font-semibold text-saffron-dark underline underline-offset-2" onClick={onChangeNumber}>Wrong number?</button>
      </p>
      {devCode && <p className="mb-3 rounded-xl bg-saffron-50 px-3 py-2 text-center text-[13px] text-saffron-dark">Test mode: your code is {devCode}</p>}
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(code) }} noValidate>
        <Field label="Code" error={error}>
          <Input inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy} disabled={code.length !== 6}>Verify</Button>
      </form>
      <Button variant="ghost" className="mt-2 w-full" disabled={busy} onClick={onResend}>Send the code again</Button>
    </Panel>
  )
}

export default OtpStep
