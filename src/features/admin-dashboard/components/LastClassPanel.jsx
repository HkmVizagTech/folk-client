import React, { useEffect, useState } from 'react'
import { CalendarCheck, ChevronRight, Users } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { requestOpen } from '../../../lib/openOnce'
import { Skeleton } from '../../../components/ui'
import { EmptyState } from '../../../components/common'
import { PanelCard } from '../../staff-common/components'

const when = (iso) => {
  try {
    const d = new Date(iso)
    return `${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })} · ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}`
  } catch { return '' }
}

/** How the last class of each residency went: how many FOLK members came. Tap one to open its attendance list. */
const LastClassPanel = ({ isAdmin, onNavigate }) => {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    callApi('getLastClassSummary').then((r) => { if (live) setRows(r.residencies || []) }).catch((e) => { if (live) { setRows([]); setError(e.message || 'Could not load') } })
    return () => { live = false }
  }, [])

  const open = (id) => {
    requestOpen(`residency:${id}`)
    onNavigate(isAdmin ? 'residencies' : 'my-residency')
    window.dispatchEvent(new Event('folk:open-residency'))
  }

  return (
    <PanelCard icon={CalendarCheck} tone="green" title="Last class attendance" description="FOLK members who came to the latest class">
      {rows === null ? <Skeleton className="h-24 rounded-2xl" /> : rows.length === 0 ? (
        <EmptyState icon={Users} title={error || 'No residencies yet'} />
      ) : (
        <ul className="divide-y divide-line/70">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => open(r.id)} className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-paper/60">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-ink">{r.name}</span>
                  {r.last ? (
                    <span className="block truncate text-[13px] text-ink-muted">
                      {when(r.last.startsAt)}{r.last.visitors ? ` · ${r.last.visitors} from other places` : ''}{r.last.newMembers ? ` · ${r.last.newMembers} new` : ''}
                    </span>
                  ) : <span className="block text-[13px] text-ink-muted">No class held yet</span>}
                  {r.last?.mine && <span className="block text-[13px] font-medium text-leaf-dark">Your members: {r.last.mine.attended} of {r.last.mine.total} came</span>}
                </span>
                {r.last && (
                  <span className="shrink-0 text-right">
                    <span className="block font-display text-[22px] font-semibold leading-none text-saffron-dark">{r.last.present}</span>
                    <span className="block text-[11px] uppercase tracking-label text-ink-muted">came</span>
                  </span>
                )}
                <ChevronRight size={16} className="shrink-0 text-ink-muted" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  )
}

export default LastClassPanel
