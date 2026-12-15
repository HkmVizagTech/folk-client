import React from 'react'
import { Plane } from 'lucide-react'
import { PanelCard } from '../../staff-common/components'
import { DAY_NAMES } from '../lib/format'

const when = (date) => { const d = new Date(`${date}T00:00:00Z`); return Number.isNaN(d.getTime()) ? '' : `${DAY_NAMES[d.getUTCDay()]}, ${d.getUTCDate()} ${d.toLocaleString('en-IN', { month: 'short', timeZone: 'UTC' })}` }

/** This residency's own members who went to another residency's class: attended, just not here. */
const AwayPanel = ({ away }) => {
  if (!away?.length) return null
  return (
    <PanelCard icon={Plane} tone="gold" title="Attended elsewhere" description="Your members who went to another residency's class recently.">
      <ul className="divide-y divide-line/70">
        {away.map((a, i) => (
          <li key={`${a.name}-${a.date}-${i}`} className="flex items-center justify-between gap-3 py-2.5 text-[14px]">
            <span className="min-w-0 truncate font-medium text-ink">{a.name}</span>
            <span className="shrink-0 text-ink-muted">{a.residencyName || 'another residency'} · {when(a.date)}</span>
          </li>
        ))}
      </ul>
    </PanelCard>
  )
}

export default AwayPanel
