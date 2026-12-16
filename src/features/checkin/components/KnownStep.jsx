import React from 'react'
import { UserCheck } from 'lucide-react'
import { Button } from '../../../components/ui'
import Panel from './Panel'
import TodayCards from './TodayCards'

/** This phone is remembered: one tap. */
const KnownStep = ({ ctx, busy, error, onMark, onNotMe }) => (
  <Panel icon={UserCheck} title={`Hare Krishna, ${ctx.knownPerson.firstName}!`}>
    <TodayCards ctx={ctx} tz={ctx.residency?.timezone} />
    {error && <p className="mt-3 text-center text-[13px] text-red-600">{error}</p>}
    <Button size="lg" className="mt-4 w-full" loading={busy} onClick={onMark}>Mark me present</Button>
    <Button variant="ghost" className="mt-2 w-full" disabled={busy} onClick={onNotMe}>Not {ctx.knownPerson.firstName}?</Button>
  </Panel>
)

export default KnownStep
