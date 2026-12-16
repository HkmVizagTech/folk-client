import React from 'react'
import { Check, ListChecks } from 'lucide-react'
import { Button } from '../../../components/ui'
import { PanelCard } from '../../staff-common/components'

/**
 * First-time guide, shown only until the residency is ready: what to do, in what order, with the button for each step.
 * It disappears by itself once there is a weekly class and at least one member.
 */
const Step = ({ n, done, title, hint, action }) => (
  <li className="flex flex-wrap items-start gap-x-3 gap-y-2 py-3">
    <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-navy text-white'}`} aria-hidden="true">
      {done ? <Check size={15} /> : n}
    </span>
    <div className="min-w-0 flex-1">
      <p className={`text-[15px] font-semibold ${done ? 'text-ink-muted line-through decoration-ink-muted/40' : 'text-ink'}`}>{title}<span className="sr-only">{done ? ' (done)' : ' (to do)'}</span></p>
      {!done && hint && <p className="text-[13px] text-ink-muted">{hint}</p>}
    </div>
    {!done && <div className="w-full pl-10 sm:w-auto sm:pl-0">{action}</div>}
  </li>
)

const SetupChecklist = ({ data, onSetClass, onAddMembers, onShowQr }) => {
  const hasClass = data.rules.length > 0
  const hasMembers = data.memberCount > 0
  if (!data.canManage || (hasClass && (hasMembers || !data.isAdmin))) return null
  return (
    <PanelCard icon={ListChecks} tone="gold" title="Get this residency ready" description="Three quick steps. This box goes away when you are done." className="mb-6">
      <ol className="divide-y divide-line/70">
        <Step n={1} done={hasClass} title="Choose the class day and time" hint="The QR only takes attendance on this day."
          action={<Button size="sm" onClick={onSetClass}>Set class day</Button>} />
        {data.isAdmin && (
          <Step n={2} done={hasMembers} title="Add the people who look after it" hint="Pick the preacher and tick who may change the schedule."
            action={<Button size="sm" onClick={onAddMembers}>Add members</Button>} />
        )}
        <Step n={data.isAdmin ? 3 : 2} done={false} title="Print the QR and put it up" hint="One QR for ever. Changing the schedule never needs a new print."
          action={<Button size="sm" variant="secondary" onClick={onShowQr}>Show QR</Button>} />
      </ol>
    </PanelCard>
  )
}

export default SetupChecklist
