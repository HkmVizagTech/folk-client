import React, { useCallback, useEffect, useState } from 'react'
import { Trash2, UserPlus } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Badge, Button, Modal, Select, Skeleton } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { dayLabel } from '../lib/format'

/** Who was at one class. A manager can add someone the QR missed, or remove a mistake. */
const AttendanceModal = ({ cls, residencyId, canManage, tz, onClose, onChanged }) => {
  const [list, setList] = useState(null)
  const [members, setMembers] = useState([])
  const [pick, setPick] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sessionId, setSessionId] = useState(cls.persisted ? cls.id : null)

  const [updated, setUpdated] = useState(null)

  // Live: the class's id is known before anyone scans, so keep asking. A class nobody has scanned into yet simply has no row.
  const load = useCallback(async (id) => {
    try {
      setList(await callApi('getClassAttendance', { sessionId: id }))
      setError('')
    } catch (e) {
      if (/no attendance yet|not-found/i.test(e.message || '')) setList((l) => l || { present: [], canManage })
      else setError(e.message)
    }
    setUpdated(new Date())
  }, [canManage])

  useEffect(() => {
    const id = sessionId || cls.id
    load(id)
    const t = setInterval(() => { if (!document.hidden) load(id) }, 4000)
    return () => clearInterval(t)
  }, [sessionId, cls.id, load])
  useEffect(() => { if (canManage) callApi('getResidencyMembers', { residencyId }).then(setMembers).catch(() => {}) }, [canManage, residencyId])

  const change = async (fn, userId) => {
    setBusy(true); setError('')
    try {
      let id = sessionId
      if (!id) { id = (await callApi('ensureClassSession', { residencyId, date: cls.date, slot: cls.slot })).sessionId; setSessionId(id) }
      await callApi(fn, { sessionId: id, userId })
      await load(id); onChanged?.(); setPick('')
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  const present = list?.present || []
  const here = new Set(present.map((p) => p.userId))
  const options = members.filter((m) => !here.has(m.id))

  return (
    <Modal open onClose={onClose} title="Attendance" description={`${dayLabel(cls.startsAt, tz)}${cls.title ? ` · ${cls.title}` : ''}`} size="md">
      {error && <Alert className="mb-4">{error}</Alert>}
      {!list ? <Skeleton className="h-24 w-full" /> : (
        <>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold uppercase tracking-label text-ink-muted">{present.length} present</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-[12px] font-semibold text-ink-soft" title={updated ? `Updated ${updated.toLocaleTimeString('en-IN')}` : ''}>
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" /></span> Live
            </span>
          </div>
          {present.length === 0 ? <p className="text-[14px] text-ink-muted">Nobody has been marked present yet.</p> : (
            <ul className="divide-y divide-line/70">
              {present.map((p) => (
                <li key={p.userId} className="flex items-center gap-2 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink">{p.name}{p.markedAt && <span className="ml-2 text-[12.5px] font-normal text-ink-muted">{new Date(p.markedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz })}</span>}</span>
                  {p.guideName && <Badge tone="neutral" size="sm">Guide: {p.guideName}</Badge>}
                  {p.isVisitor && <Badge tone="saffron" size="sm">Visitor{p.homeResidency ? ` · ${p.homeResidency}` : ''}</Badge>}
                  {p.flagged && <Badge tone="warning" size="sm">Far from centre{p.distanceM ? ` · ${p.distanceM >= 1000 ? `${(p.distanceM / 1000).toFixed(1)} km` : `${p.distanceM} m`}` : ''}</Badge>}
                  {p.source === 'new-member' && <Badge tone="gold" size="sm">New</Badge>}
                  {canManage && <Button size="icon" variant="ghost" aria-label={`Remove ${p.name}`} disabled={busy} onClick={() => change('removeClassAttendance', p.userId)}><Trash2 size={16} /></Button>}
                </li>
              ))}
            </ul>
          )}
          {canManage && (
            <div className="mt-5 flex gap-2 border-t border-line/80 pt-4">
              <Select aria-label="Add a member" value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Add someone the QR missed…</option>
                {options.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </Select>
              <Button disabled={!pick} loading={busy} onClick={() => change('markClassAttendanceManual', pick)}><UserPlus size={16} aria-hidden="true" /> Add</Button>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}

export default AttendanceModal
