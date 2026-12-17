import React, { useCallback, useEffect, useState } from 'react'
import { Landmark, Plus, QrCode, Users } from 'lucide-react'
import { callApi } from '../../lib/api'
import { consumeOpenId } from '../../lib/openOnce'
import { Badge, Button, Card } from '../../components/ui'
import { EmptyState, Page, PageHeader } from '../../components/common'
import { Alert } from '../staff-common/components'
import ResidencyView from './ResidencyView'
import ResidencyFormModal from './components/ResidencyFormModal'
import { classWhen } from './lib/format'

/** Admin: every residency, create one, open one to run it. */
const ResidenciesPage = () => {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(() => consumeOpenId('residency'))
  const [form, setForm] = useState(undefined)        // undefined closed, null new, object editing
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [rev, setRev] = useState(0)                 // bumped after an edit so the open residency reloads

  // Already on this page when a join-request notice is tapped: open that residency now.
  useEffect(() => {
    const h = () => { const id = consumeOpenId('residency'); if (id) setOpenId(id) }
    window.addEventListener('folk:open-residency', h)
    return () => window.removeEventListener('folk:open-residency', h)
  }, [])

  const load = useCallback(() => callApi('listResidencies').then(setList).catch((e) => setError(e.message || 'Could not load residencies')), [])
  useEffect(() => { load() }, [load])

  const save = async (payload) => {
    setSaving(true); setFormError('')
    try {
      const r = await callApi('saveResidency', payload)
      setForm(undefined); setRev((n) => n + 1); await load()
      if (!payload.id) setOpenId(r.residencyId)
    } catch (e) { setFormError(e.message) } finally { setSaving(false) }
  }

  if (openId) {
    return (
      <>
        <ResidencyView key={rev} residencyId={openId} onBack={() => { setOpenId(''); load() }} onEdit={(res) => { setFormError(''); setForm(res) }} />
        <ResidencyFormModal open={form !== undefined} residency={form} busy={saving} error={formError} onClose={() => setForm(undefined)} onSave={save} />
      </>
    )
  }

  return (
    <Page width="max-w-5xl" className="pb-10" revealKey={!!list}>
      <PageHeader
        kicker="Team" title="Residencies & class rooms"
        description="Each residency has one permanent attendance QR. Assign members, then they and you can follow class attendance."
        actions={<Button onClick={() => { setFormError(''); setForm(null) }}><Plus size={18} aria-hidden="true" /> New residency or class room</Button>}
      />
      {error && <Alert className="mb-4" onDismiss={() => setError('')}>{error}</Alert>}
      {list && list.length === 0 && (
        <EmptyState icon={Landmark} title="No residencies yet" description="Create the first one to get its attendance QR." action={<Button onClick={() => setForm(null)}>New residency</Button>} />
      )}
      <div className="grid gap-4 sm:grid-cols-2 min-[1500px]:grid-cols-3 min-[2000px]:grid-cols-4">
        {(list || []).map((r) => (
          <Card key={r.id} data-reveal interactive className="flex cursor-pointer flex-col gap-3" onClick={() => setOpenId(r.id)}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-display text-[18px] font-semibold text-ink">{r.name}</h3>
                {r.kind === 'classroom' && <Badge tone="saffron" size="sm" className="mt-1">Class room</Badge>}
                {r.address && <p className="truncate text-[13px] text-ink-muted">{r.address}</p>}
              </div>
              {!r.active ? <Badge tone="warning" size="sm">Paused</Badge> : !r.nextClass ? <Badge tone="warning" size="sm">Needs a class day</Badge> : <Badge tone="success" size="sm" dot>Active</Badge>}
            </div>
            <p className="inline-flex items-center gap-1.5 text-[14px] text-ink-soft"><Users size={15} aria-hidden="true" />{r.memberCount} {r.memberCount === 1 ? 'member' : 'members'}</p>
            {r.guides?.length > 0 && <p className="-mt-1.5 text-[13px] text-ink-muted">Devotees: {r.guides.map((g) => g.name).join(', ')}</p>}
            {r.managers.length > 0 && <p className="-mt-1.5 text-[13px] text-ink-muted">Can change schedule: {r.managers.join(', ')}</p>}
            <p className="text-[14px] text-ink-soft">{r.nextClass ? `Next class: ${classWhen(r.nextClass, r.timezone)}` : 'No class scheduled yet'}</p>
            <Button variant="soft" className="mt-auto w-full" onClick={(e) => { e.stopPropagation(); setOpenId(r.id) }}><QrCode size={16} aria-hidden="true" /> Manage &amp; QR</Button>
          </Card>
        ))}
      </div>
      <ResidencyFormModal open={form !== undefined} residency={form} busy={saving} error={formError} onClose={() => setForm(undefined)} onSave={save} />
    </Page>
  )
}

export default ResidenciesPage
