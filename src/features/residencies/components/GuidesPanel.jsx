import React, { useCallback, useEffect, useState } from 'react'
import { HeartHandshake } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Button } from '../../../components/ui'
import { Alert, PanelCard } from '../../staff-common/components'

/** Admin: choose which devotees (FOLK guides) run this residency. A devotee can run several residencies. */
const GuidesPanel = ({ residencyId, onChanged }) => {
  const [guides, setGuides] = useState(null)
  const [picked, setPicked] = useState(new Set())
  const [saved, setSaved] = useState(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => callApi('listGuides').then((g) => {
    setGuides(g)
    const on = new Set(g.filter((x) => x.residencyIds.includes(residencyId)).map((x) => x.id))
    setPicked(on); setSaved(on)
  }).catch((e) => setError(e.message)), [residencyId])
  useEffect(() => { load() }, [load])

  const toggle = (id) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const dirty = picked.size !== saved.size || [...picked].some((x) => !saved.has(x))
  const save = async () => {
    setBusy(true); setError('')
    try { await callApi('setResidencyGuides', { residencyId, guideIds: [...picked] }); await load(); onChanged?.() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  return (
    <PanelCard icon={HeartHandshake} tone="maroon" title="Devotees who run this residency" description="They see its members and their activity, add members, and create events for it.">
      {error && <Alert className="mb-3" onDismiss={() => setError('')}>{error}</Alert>}
      {!guides ? <p className="text-[14px] text-ink-muted">Loading…</p> : guides.length === 0 ? (
        <p className="text-[14px] text-ink-muted">No devotees yet. Add one in Members: choose the role &ldquo;Devotee&rdquo;.</p>
      ) : (
        <>
          <ul className="divide-y divide-line/70">
            {guides.map((g) => (
              <li key={g.id}>
                <label className="flex cursor-pointer items-center gap-3 py-2.5">
                  <input type="checkbox" className="h-5 w-5 accent-navy" checked={picked.has(g.id)} onChange={() => toggle(g.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-ink">{g.name}</span>
                    <span className="block text-[13px] text-ink-muted">{g.phone || 'No phone'} · runs {g.residencyIds.length} {g.residencyIds.length === 1 ? 'residency' : 'residencies'}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <Button className="mt-3" size="sm" loading={busy} disabled={!dirty} onClick={save}>Save devotees</Button>
        </>
      )}
    </PanelCard>
  )
}

export default GuidesPanel
