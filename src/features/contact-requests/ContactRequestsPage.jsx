import React, { useMemo, useState } from 'react'
import { Check, Inbox, Mail, Phone, RotateCcw } from 'lucide-react'
import { orderBy, limit, doc, updateDoc, serverTimestamp } from '../../lib/pgstore'
import { db } from '../../lib/firebase'
import { useFirestore } from '../../hooks/useFirestore'
import { Badge, Button, Card, Pagination, Skeleton } from '../../components/ui'
import { usePagination } from '../../hooks/usePagination'
import { Alert } from '../staff-common/components'
import { EmptyState, Page, PageHeader } from '../../components/common'

const toDate = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : null)
const when = (v) => {
  const d = toDate(v)
  return d ? d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : ''
}

/** Admin: messages sent from the website's Contact page. */
const ContactRequestsPage = () => {
  const q = useMemo(() => [orderBy('createdAt', 'desc'), limit(200)], [])
  const { data, loading } = useFirestore('contact_messages', q)
  const [filter, setFilter] = useState('new')
  const [error, setError] = useState('')

  const setStatus = async (m, status) => {
    setError('')
    try { await updateDoc(doc(db, 'contact_messages', m.id), { status, updatedAt: serverTimestamp() }) } catch (e) { setError(e.message || 'Could not update') }
  }
  const items = data.filter((m) => (filter === 'new' ? m.status !== 'done' : m.status === 'done'))
  const pager = usePagination(items, { pageSize: 10, resetKey: filter })
  const openCount = data.filter((m) => m.status !== 'done').length

  return (
    <Page width="max-w-3xl" className="pb-10">
      <PageHeader kicker="Team" title="Contact requests" description="Messages people send from the website's Contact page. Call or write back, then mark them done." />
      {error && <Alert className="mb-4" onDismiss={() => setError('')}>{error}</Alert>}
      <div className="mb-4 flex gap-2">
        <Button size="sm" variant={filter === 'new' ? 'primary' : 'secondary'} onClick={() => setFilter('new')}>Open ({openCount})</Button>
        <Button size="sm" variant={filter === 'done' ? 'primary' : 'secondary'} onClick={() => setFilter('done')}>Done</Button>
      </div>
      {loading ? <Skeleton className="h-32 rounded-2xl" /> : items.length === 0 ? (
        <EmptyState icon={Inbox} title={filter === 'new' ? 'No open requests' : 'Nothing marked done yet'} />
      ) : (
        <>
        <ul ref={pager.anchorRef} className="scroll-mt-24 space-y-3">
          {pager.pageItems.map((m) => (
            <li key={m.id}>
              <Card className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-semibold text-ink">{m.name || 'Visitor'}</p>
                    <p className="text-[12px] text-ink-muted">{when(m.createdAt)}</p>
                  </div>
                  {m.topic && <Badge tone="saffron" size="sm">{m.topic}</Badge>}
                </div>
                <p className="whitespace-pre-wrap break-words text-[14px] text-ink user-text">{m.message}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-[13px] font-medium text-ink"><Phone size={14} aria-hidden="true" />{m.phone}</a>}
                  {m.email && <a href={`mailto:${m.email}`} className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-[13px] font-medium text-ink"><Mail size={14} aria-hidden="true" /><span className="truncate">{m.email}</span></a>}
                  <span className="flex-1" />
                  {m.status === 'done'
                    ? <Button size="sm" variant="ghost" onClick={() => setStatus(m, 'new')}><RotateCcw size={14} aria-hidden="true" /> Reopen</Button>
                    : <Button size="sm" onClick={() => setStatus(m, 'done')}><Check size={14} aria-hidden="true" /> Mark done</Button>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <Pagination pager={pager} label="requests" sizes={[10, 25, 50]} className="mt-4" />
        </>
      )}
    </Page>
  )
}

export default ContactRequestsPage
