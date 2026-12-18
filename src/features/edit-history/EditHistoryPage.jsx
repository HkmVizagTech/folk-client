import React, { useEffect, useState } from 'react'
import { ArrowRight, History } from 'lucide-react'
import { callApi } from '../../lib/api'
import { Badge, Card, Skeleton } from '../../components/ui'
import { Alert } from '../staff-common/components'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import { EmptyState, Page, PageHeader } from '../../components/common'

const ROLE = { admin: 'Admin', folks_head: 'Devotee', devotee: 'FOLK member' }
const KINDS = [['', 'Everything'], ['trips', 'Yatras'], ['trip_registrations', 'Registrations'], ['residencies', 'Residencies'], ['weekly_programs', 'Class timetable']]
const TYPE = { create: 'Created', delete: 'Deleted', update: 'Edited' }

const when = (iso) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
}
const label = (f) => f.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
const show = (v) => {
  if (v === null || v === undefined || v === '') return 'empty'
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (typeof v === 'object') return JSON.stringify(v, null, 1)
  return String(v)
}

/** Admin: who changed which yatra, residency or registration, with the old and the new value. */
const EditHistoryPage = () => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [kind, setKind] = useState('')
  const [actorId, setActorId] = useState('')
  const [onlyOthers, setOnlyOthers] = useState(false)

  useEffect(() => {
    let live = true
    setData(null)
    callApi('getEditHistory', { collection: kind, actorId, excludeAdmins: onlyOthers })
      .then((r) => { if (live) setData(r) })
      .catch((e) => { if (live) setError(e.message || 'Could not load') })
    return () => { live = false }
  }, [kind, actorId, onlyOthers])

  const pager = usePagination(data?.rows || [], { pageSize: 10, resetKey: `${kind}|${actorId}|${onlyOthers}|${data ? data.rows.length : -1}` })
  const sel = 'h-10 min-w-0 rounded-full border border-line bg-white px-4 text-[13px] font-medium text-ink outline-none focus:border-saffron'
  return (
    <Page width="max-w-4xl" className="pb-10">
      <PageHeader kicker="Team" title="Edit history" description="Every change made to a yatra, a residency, a registration or a class timetable: who did it, when, and the old and new value." />
      {error && <Alert className="mb-4" onDismiss={() => setError('')}>{error}</Alert>}
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel} aria-label="What was edited">
          {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={actorId} onChange={(e) => setActorId(e.target.value)} className={sel} aria-label="Who edited">
          <option value="">Anyone</option>
          {(data?.actors || []).map((a) => <option key={a.id} value={a.id}>{a.name} ({ROLE[a.role] || a.role})</option>)}
        </select>
        <label className="flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-[13px] font-medium text-ink">
          <input type="checkbox" checked={onlyOthers} onChange={(e) => setOnlyOthers(e.target.checked)} /> Hide admin edits
        </label>
      </div>
      {!data ? <Skeleton className="h-40 rounded-3xl" /> : data.rows.length === 0 ? <EmptyState icon={History} title="No edits recorded yet" description="Changes made from now on will appear here." /> : (
        <>
        <ul ref={pager.anchorRef} className="space-y-3 scroll-mt-24">
          {pager.pageItems.map((r) => (
            <li key={r.id}>
              <Card className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-ink">{r.title}</p>
                    <p className="text-[12px] text-ink-muted">{TYPE[r.editType] || r.editType} by <span className="font-medium text-ink-soft">{r.actorName || 'Unknown'}</span> ({ROLE[r.actorRole] || r.actorRole || 'unknown role'}) · {when(r.at)}</p>
                  </div>
                  <Badge tone="saffron" size="sm">{r.kind}</Badge>
                </div>
                {r.changes?.length > 0 && (
                  <ul className="divide-y divide-line rounded-2xl bg-paper">
                    {r.changes.map((c) => (
                      <li key={c.field} className="px-4 py-3">
                        <p className="text-[12px] font-semibold text-ink-soft">{label(c.field)}</p>
                        <div className="mt-1 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
                          <pre className="min-w-0 flex-1 whitespace-pre-wrap break-words rounded-xl bg-red-50 px-3 py-2 font-sans text-[13px] text-red-700">{show(c.old)}</pre>
                          <ArrowRight size={16} className="hidden shrink-0 self-center text-ink-muted sm:block" aria-hidden="true" />
                          <pre className="min-w-0 flex-1 whitespace-pre-wrap break-words rounded-xl bg-leaf-50 px-3 py-2 font-sans text-[13px] text-leaf-dark">{show(c.new)}</pre>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </li>
          ))}
        </ul>
        <Pagination pager={pager} label="edits" sizes={[10, 25, 50]} className="mt-4" />
        </>
      )}
    </Page>
  )
}

export default EditHistoryPage
