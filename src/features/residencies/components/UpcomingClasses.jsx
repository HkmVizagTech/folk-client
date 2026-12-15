import React, { useState } from 'react'
import { CalendarDays, CalendarPlus } from 'lucide-react'
import { Badge, Button } from '../../../components/ui'
import { EmptyState } from '../../../components/common'
import { PanelCard } from '../../staff-common/components'
import { classWhen, hasStarted } from '../lib/format'

const TONE = { scheduled: 'success', cancelled: 'danger', rescheduled: 'warning' }
const LABEL = { scheduled: 'Scheduled', cancelled: 'Cancelled', rescheduled: 'Moved' }

/** The next weeks of classes, from the weekly rule plus every one-off change. Managers can cancel, move or add. */
const SHOWN = 5

const UpcomingClasses = ({ data, busy, onAction, onAdd, onAttendance }) => {
  const tz = data.residency.timezone
  const [all, setAll] = useState(false)
  const rows = all ? data.upcoming : data.upcoming.slice(0, SHOWN)
  const firstScheduled = data.upcoming.find((c) => c.status === 'scheduled')
  return (
    <PanelCard
      icon={CalendarDays}
      title="Upcoming classes"
      description="Cancel, move or add a class here. The same QR follows it straight away."
      actions={data.canManage && <Button size="sm" variant="secondary" onClick={onAdd}><CalendarPlus size={15} aria-hidden="true" /> Add a class</Button>}
    >
      {data.upcoming.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No classes scheduled" description={data.canManage ? 'Set the weekly class day below, or add a one-off class.' : 'The weekly class day has not been set yet.'} />
      ) : (
        <ul className="divide-y divide-line/70">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
              <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                <p className="text-[15px] font-semibold text-ink">{classWhen(c, tz)}{firstScheduled && c.id === firstScheduled.id && <span className="ml-2 align-middle text-[11px] font-bold uppercase tracking-wide text-saffron-dark">Next</span>}</p>
                <p className="text-[13px] text-ink-muted">
                  {c.title || 'FOLK class'}{c.origin === 'admin' && c.status === 'scheduled' ? ' · one-off' : ''}{c.note ? ` · ${c.note}` : ''}
                  {c.present > 0 ? ` · ${c.present} present` : ''}
                </p>
              </div>
              <Badge tone={TONE[c.status]} size="sm">{LABEL[c.status]}</Badge>
              <div className="flex gap-2">
                {hasStarted(c) && c.status === 'scheduled' && <Button size="sm" variant="soft" onClick={() => onAttendance(c)}>Attendance</Button>}
                {data.canManage && c.status === 'scheduled' && <>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAction('move', c)}>Move</Button>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAction('cancel', c)}>Cancel</Button>
                </>}
                {data.canManage && c.status === 'cancelled' && <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAction('restore', c)}>Restore</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {data.upcoming.length > SHOWN && (
        <button type="button" onClick={() => setAll((v) => !v)} className="mt-2 inline-flex min-h-[44px] items-center text-[13px] font-semibold text-navy hover:underline">{all ? 'Show fewer' : `Show all ${data.upcoming.length} classes`}</button>
      )}
    </PanelCard>
  )
}

export default UpcomingClasses
