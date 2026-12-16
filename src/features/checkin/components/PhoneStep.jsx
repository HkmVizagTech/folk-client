import React, { useState } from 'react'
import { Phone } from 'lucide-react'
import { Button, Field, Input } from '../../../components/ui'
import Panel from './Panel'
import ClassCard from './ClassCard'

const PhoneStep = ({ ctx, busy, error, onSubmit, initial = '' }) => {
  const [value, setValue] = useState(initial)
  return (
    <Panel icon={Phone} title="Mark your attendance">
      <ClassCard cls={ctx.session} tz={ctx.residency?.timezone} />
      <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(value) }} noValidate>
        <Field label="Your mobile number" hint="We use it to find you, so you only fill your details once." error={error}>
          <Input type="tel" inputMode="numeric" autoComplete="tel" autoFocus placeholder="98765 43210" value={value} onChange={(e) => setValue(e.target.value)} maxLength={16} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>Continue</Button>
      </form>
    </Panel>
  )
}

export default PhoneStep
