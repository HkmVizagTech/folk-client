import React from 'react'
import { UserCheck } from 'lucide-react'
import { Button } from '../../../components/ui'
import Panel from './Panel'

const ConfirmStep = ({ masked, busy, error, onConfirm, onChangeNumber }) => (
  <Panel icon={UserCheck} title="Is this you?">
    <p className="text-center font-display text-[24px] font-semibold text-navy">{masked}</p>
    {error && <p className="mt-3 text-center text-[13px] text-red-600">{error}</p>}
    <Button size="lg" className="mt-5 w-full" loading={busy} onClick={onConfirm}>Yes, mark me present</Button>
    <Button variant="ghost" className="mt-2 w-full" disabled={busy} onClick={onChangeNumber}>No, use a different number</Button>
  </Panel>
)

export default ConfirmStep
