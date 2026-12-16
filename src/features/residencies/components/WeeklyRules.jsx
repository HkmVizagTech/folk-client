import React from 'react'
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui'
import { PanelCard } from '../../staff-common/components'
import { to12 } from '../../weekly-schedule/lib/schedule'
import { DAY_NAMES } from '../lib/format'

/** The standing weekly class day and time. Everything else (cancel / move / extra) is an exception to it. */
const WeeklyRules = ({ data, busy, onEdit, onDelete }) => (
  <PanelCard
    icon={CalendarClock}
    tone="green"
    title="Weekly class"
    description="The day and time the class normally happens."
    actions={data.canManage && <Button size="sm" variant="secondary" onClick={() => onEdit(null)}><Plus size={15} aria-hidden="true" /> {data.rules.length ? 'Add another day' : 'Set class day'}</Button>}
  >
    {data.rules.length === 0 ? (
      <p className="text-[14px] text-ink-muted">No weekly class set. Until one is, the QR says there is no class.</p>
    ) : (
      <ul className="divide-y divide-line/70">
        {data.rules.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-ink">Every {DAY_NAMES[r.day]}, {to12(r.time)}{r.endTime ? ` – ${to12(r.endTime)}` : ''}</p>
              <p className="text-[13px] text-ink-muted">{r.title}</p>
            </div>
            {data.canManage && <>
              <Button size="icon" variant="ghost" aria-label="Edit" disabled={busy} onClick={() => onEdit(r)}><Pencil size={16} /></Button>
              <Button size="icon" variant="ghost" aria-label="Delete" disabled={busy} onClick={() => onDelete(r)}><Trash2 size={16} /></Button>
            </>}
          </li>
        ))}
      </ul>
    )}
  </PanelCard>
)

export default WeeklyRules
