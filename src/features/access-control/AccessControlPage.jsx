import React, { useMemo, useState } from 'react'
import { Page, PageHeader } from '../../components/common'
import { Card, Badge, Skeleton } from '../../components/ui'
import { useAccessGrants } from './hooks/useAccessGrants'
import MemberList from './components/MemberList'
import MemberAccessPanel from './components/MemberAccessPanel'

/** Container: admins decide which app sections each member can open. */
const AccessControlPage = () => {
  const { members, loading, preview, savingId, error, setModules, reset } = useAccessGrants()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      const staff = m.role === 'admin' || m.role === 'folks_head'
      if (filter === 'members' && staff) return false
      if (filter === 'staff' && !staff) return false
      if (filter === 'custom' && !m.customised) return false
      return !q || m.displayName.toLowerCase().includes(q) || String(m.phone || '').replace(/\s/g, '').includes(q.replace(/\s/g, ''))
    })
  }, [members, search, filter])

  const selected = members.find((m) => m.id === selectedId) || visible[0] || null

  return (
    <Page width="max-w-7xl" className="pb-10" revealKey={loading}>
      <PageHeader
        kicker="Admin"
        title="Member access"
        description="Choose which sections each member can open. Guides and admins always see everything."
        actions={preview && <Badge tone="gold" dot>Preview data</Badge>}
      />
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr] items-start">
        <Card data-reveal className="min-w-0">
          {loading ? <Skeleton className="h-64 w-full" /> : (
            <MemberList members={visible} selectedId={selected?.id} onSelect={setSelectedId} search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} />
          )}
        </Card>
        <div data-reveal className="min-w-0">
          {selected
            ? <MemberAccessPanel key={selected.id} member={selected} saving={savingId === selected.id} onChange={setModules} onReset={reset} />
            : !loading && <Card className="text-center text-ink-muted">Select a member to manage access.</Card>}
        </div>
      </div>
    </Page>
  )
}

export default AccessControlPage
