import React, { useEffect, useMemo, useState } from 'react'
import { consumeOpen } from '../../lib/openOnce'
import { guideLabel } from '../../lib/guideLabel'
import { Download, Plus } from 'lucide-react'
import { Page, PageHeader } from '../../components/common'
import { Button, Pagination } from '../../components/ui'
import { usePagination } from '../../hooks/usePagination'
import { useAuth } from '../../hooks/useAuth'
import { useFirestore } from '../../hooks/useFirestore'
import { Alert } from '../staff-common/components'
import { useDevoteeActions } from './hooks/useDevoteeActions'
import { filterDevotees, summarize } from './lib/filters'
import { exportDevotees } from './lib/exportDevotees'
import DevoteeStats from './components/DevoteeStats'
import DevoteeToolbar from './components/DevoteeToolbar'
import DevoteeGrid from './components/DevoteeGrid'
import DevoteeFormModal from './components/DevoteeFormModal'
import QrPassModal from './components/QrPassModal'

const DevoteesPage = () => {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { data: everyone, loading } = useFirestore('users')
  // A guide sees FOLK members only (their own people), never the team's accounts. An admin sees everyone.
  const devotees = useMemo(() => (isAdmin ? everyone : everyone.filter((u) => (u.role || 'devotee') === 'devotee')), [everyone, isAdmin])
  const guides = useMemo(() => everyone.filter((u) => u.role === 'folks_head' || (u.role === 'admin' && u.guideCode)).map((u) => ({ id: u.id, name: guideLabel(u) || 'Guide' })).sort((a, b) => a.name.localeCompare(b.name)), [everyone])
  const actions = useDevoteeActions({ isAdmin, user })

  const [search, setSearch] = useState('')
  const [guide, setGuide] = useState('All')
  const [form, setForm] = useState(null) // null = closed, { devotee } = open (devotee null = new)
  const [qrFor, setQrFor] = useState(null)
  useEffect(() => { if (consumeOpen('member')) setForm({ devotee: null }) }, [])

  const filtered = useMemo(() => filterDevotees(devotees, guide, search), [devotees, guide, search])
  const summary = useMemo(() => summarize(devotees), [devotees])
  const pager = usePagination(filtered, { pageSize: 24, resetKey: `${guide}|${search}` })

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) await actions.remove(id)
  }

  const handleQr = async (devotee) => {
    const qrToken = await actions.generateQrToken(devotee)
    if (qrToken) setQrFor({ ...devotee, qrToken })
  }

  return (
    <Page width="max-w-7xl" className="pb-10" revealKey={loading}>
      <PageHeader
        kicker="Staff"
        title="All members"
        description={isAdmin ? 'Everyone registered with FOLK. Search, add or edit.' : 'The FOLK members you guide. Search, add or edit.'}
        actions={<>
          <Button variant="secondary" onClick={() => exportDevotees(filtered)} disabled={filtered.length === 0}><Download size={18} aria-hidden="true" /> Export</Button>
          <Button onClick={() => setForm({ devotee: null })}><Plus size={18} aria-hidden="true" /> Add member</Button>
        </>}
      />

      {actions.pageError && <Alert className="mb-6" onDismiss={actions.clearError}>{actions.pageError}</Alert>}

      <DevoteeStats summary={summary} isAdmin={isAdmin} />
      <DevoteeToolbar search={search} onSearch={setSearch} guide={guide} onGuide={setGuide} guides={isAdmin ? guides : null} shown={filtered.length} total={devotees.length} />
      <div ref={pager.anchorRef} className="scroll-mt-24" />
      <DevoteeGrid devotees={pager.pageItems} loading={loading} canDelete={isAdmin} onQr={setQrFor} onEdit={(devotee) => setForm({ devotee })} onDelete={handleDelete} />
      {!loading && <Pagination pager={pager} label="members" sizes={[12, 24, 48, 96]} className="mt-6" />}

      {form && <DevoteeFormModal devotee={form.devotee} isAdmin={isAdmin} existing={everyone} onSubmit={(values, guide) => actions.save(values, form.devotee, guide)} onClose={() => setForm(null)} />}
      <QrPassModal devotee={qrFor} onClose={() => setQrFor(null)} onGenerate={handleQr} />
    </Page>
  )
}

export default DevoteesPage
