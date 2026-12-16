import React from 'react'
import { ClipboardList, Download } from 'lucide-react'
import { Badge, Button } from '../../../components/ui'
import { PanelCard } from '../../staff-common/components'
import { classWhen } from '../lib/format'

/** Past classes with who came. A row opens the attendance list. */
const RecentClasses = ({ data, busy, onOpen, onExport }) => (
  <PanelCard icon={ClipboardList} tone="maroon" title="Past classes" description="Attendance for the most recent classes." flush
    actions={data.canManage && <Button size="sm" variant="secondary" loading={busy} onClick={onExport}><Download size={15} aria-hidden="true" /> Download CSV</Button>}>
    {data.recent.length === 0 ? (
      <p className="px-5 pb-5 text-[14px] text-ink-muted sm:px-6">No class attendance has been recorded yet.</p>
    ) : (
      <ul className="divide-y divide-line/70">
        {data.recent.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => onOpen(c)} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-paper sm:px-6">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink">{classWhen(c, data.residency.timezone)}</span>
                <span className="block text-[13px] text-ink-muted">{c.title || 'FOLK class'}</span>
              </span>
              {c.flagged > 0 && <Badge tone="warning" size="sm">{c.flagged} far away</Badge>}
              {c.newMembers > 0 && <Badge tone="gold" size="sm">{c.newMembers} new</Badge>}
              {c.visitors > 0 && <Badge tone="saffron" size="sm">{c.visitors} visitor{c.visitors > 1 ? 's' : ''}</Badge>}
              <span className="w-16 text-right font-display text-[22px] font-semibold tabular-nums text-navy">{c.present}</span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </PanelCard>
)

export default RecentClasses
