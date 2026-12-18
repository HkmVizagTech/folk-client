import React, { useEffect, useMemo, useState } from 'react'
import { Activity, Search } from 'lucide-react'
import { callApi } from '../../lib/api'
import { Badge, Card, Pagination, Skeleton } from '../../components/ui'
import { usePagination } from '../../hooks/usePagination'
import { Alert } from '../staff-common/components'
import { EmptyState, Page, PageHeader } from '../../components/common'

const STATUS = {
  online: { label: 'Online now', tone: 'success' },
  today: { label: 'Today', tone: 'leaf' },
  week: { label: 'This week', tone: 'gold' },
  earlier: { label: 'Earlier', tone: 'neutral' },
  never: { label: 'Never opened', tone: 'danger' },
}
const ROLE = { admin: 'Admin', folks_head: 'Devotee', devotee: 'FOLK member' }
const ROLES = [['all', 'Everyone'], ['admin', 'Admins'], ['folks_head', 'Devotees (guides)'], ['devotee', 'FOLK members']]
const FILTERS = [['all', 'All'], ['online', 'Online now'], ['today', 'Today'], ['week', 'This week'], ['never', 'Never opened']]

const when = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
}

const Tile = ({ label, value, tone }) => (
  <div className={`rounded-3xl p-4 ${tone}`}>
    <p className="text-[24px] font-semibold leading-none text-ink">{value}</p>
    <p className="mt-1.5 text-[12px] font-medium text-ink-soft">{label}</p>
  </div>
)

/** Admin: when every member last logged in and last used the app. */
const MemberActivityPage = () => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [role, setRole] = useState('all')

  useEffect(() => {
    let live = true
    const load = () => callApi('getMemberActivity', {}).then((r) => { if (live) setData(r) }).catch((e) => { if (live) setError(e.message || 'Could not load') })
    load()
    const t = setInterval(load, 60000)
    return () => { live = false; clearInterval(t) }
  }, [])

  const rows = useMemo(() => {
    if (!data) return []
    const term = q.trim().toLowerCase()
    return data.rows.filter((r) => {
      if (role !== 'all' && r.role !== role) return false
      if (filter === 'online' && r.status !== 'online') return false
      if (filter === 'today' && !['online', 'today'].includes(r.status)) return false
      if (filter === 'week' && !['online', 'today', 'week'].includes(r.status)) return false
      if (filter === 'never' && r.status !== 'never') return false
      return !term || `${r.name} ${r.phone} ${r.guideName}`.toLowerCase().includes(term)
    })
  }, [data, filter, q, role])

  const pager = usePagination(rows, { pageSize: 25, resetKey: `${role}|${filter}|${q}` })

  // Tiles follow the chosen role, so each group's activity reads at a glance.
  const inRole = useMemo(() => (data ? data.rows.filter((r) => role === 'all' || r.role === role) : []), [data, role])
  const count = (f) => inRole.filter(f).length
  const roleCount = (k) => (data ? data.rows.filter((r) => k === 'all' || r.role === k).length : 0)

  return (
    <Page width="max-w-5xl" className="pb-10">
      <PageHeader kicker="Team" title="Member activity" description="When each member last logged in and last had the app or website open. Updates every minute." />
      {error && <Alert className="mb-4" onDismiss={() => setError('')}>{error}</Alert>}
      {!data ? <Skeleton className="h-40 rounded-3xl" /> : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Tile label="Online now" value={count((r) => r.status === 'online')} tone="bg-leaf-50" />
            <Tile label="Active today" value={count((r) => r.status === 'online' || r.status === 'today')} tone="bg-saffron-50" />
            <Tile label="Active in 7 days" value={count((r) => ['online', 'today', 'week'].includes(r.status))} tone="bg-navy-50" />
            <Tile label="Never opened" value={count((r) => r.status === 'never')} tone="bg-paper-dark" />
          </div>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Show activity of">
            {ROLES.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={role === id} onClick={() => setRole(id)} className={`h-10 shrink-0 rounded-full px-4 text-[13.5px] font-semibold ${role === id ? 'bg-navy text-white' : 'bg-white text-ink-soft border border-line'}`}>{label} <span className="opacity-70">{roleCount(id)}</span></button>
            ))}
          </div>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or guide" className="h-11 w-full rounded-full border border-line bg-white pl-11 pr-4 text-[14px] text-ink outline-none focus:border-saffron" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {FILTERS.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setFilter(id)} className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold ${filter === id ? 'bg-saffron text-white' : 'bg-white text-ink-soft border border-line'}`}>{label}</button>
              ))}
            </div>
          </div>
          {rows.length === 0 ? <EmptyState icon={Activity} title="No members match" /> : (
            <ul ref={pager.anchorRef} className="space-y-2.5 scroll-mt-24">
              {pager.pageItems.map((r) => (
                <li key={r.id}>
                  <Card className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="truncate text-[15px] font-semibold text-ink">{r.name}</p>
                      <p className="truncate text-[12px] text-ink-muted">{ROLE[r.role] || r.role}{r.phone ? ` · ${String(r.phone).slice(-10)}` : ''}{r.guideName ? ` · Guide: ${r.guideName}` : ''}</p>
                    </div>
                    <div className="text-[12px] text-ink-soft">
                      <p>Last active: <span className="font-medium text-ink">{when(r.lastSeenAt)}</span></p>
                      <p>Last login: <span className="font-medium text-ink">{when(r.lastLoginAt)}</span> · {r.loginCount} login{r.loginCount === 1 ? '' : 's'}</p>
                    </div>
                    <Badge tone={STATUS[r.status]?.tone || 'neutral'} size="sm">{STATUS[r.status]?.label || r.status}</Badge>
                  </Card>
                </li>
              ))}
            </ul>
          )}
          <Pagination pager={pager} label="members" className="mt-4" />
        </>
      )}
    </Page>
  )
}

export default MemberActivityPage
