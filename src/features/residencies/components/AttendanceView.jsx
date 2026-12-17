import React, { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Download, Phone, Trash2, UserPlus } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Badge, Button, Card, Select, Skeleton } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { downloadCsv } from '../../staff-common/lib/csv'
import { dayLabel } from '../lib/format'

const timeOf = (iso, tz) => (iso ? new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz }).format(new Date(iso)) : '')
// "+91 98765 43210" whatever way it was saved (10 digits, 91..., +91...).
const prettyPhone = (raw) => {
  let d = String(raw || '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : String(raw || '')
}
const kindOf = (p) => (p.isVisitor ? 'Visitor' : p.source === 'new-member' ? 'New member' : 'Member')

/**
 * Who came to one class, as a page of its own: name, mobile number and the time they arrived. A guide can take the
 * list away as a CSV. A manager can add someone the QR missed or remove a mistake.
 */
const AttendanceView = ({ cls, residencyId, residencyName, canManage, tz, onClose, onChanged }) => {
  const [list, setList] = useState(null)
  const [members, setMembers] = useState([])
  const [pick, setPick] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sessionId, setSessionId] = useState(cls.persisted ? cls.id : null)

  const load = useCallback(async (id) => {
    try {
      setList(await callApi('getClassAttendance', { sessionId: id }))
      setError('')
    } catch (e) {
      if (/no attendance yet|not-found/i.test(e.message || '')) setList((l) => l || { present: [], canManage })
      else setError(e.message)
    }
  }, [canManage])

  useEffect(() => {
    window.scrollTo?.({ top: 0 })
    const id = sessionId || cls.id
    load(id)
    const t = setInterval(() => { if (!document.hidden) load(id) }, 5000)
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

  const present = [...(list?.present || [])].sort((a, b) => String(a.markedAt || '').localeCompare(String(b.markedAt || '')))
  const here = new Set(present.map((p) => p.userId))
  const options = members.filter((m) => !here.has(m.id))

  const exportCsv = () => {
    const day = cls.date || new Date().toISOString().slice(0, 10)
    downloadCsv(`attendance_${(residencyName || 'class').replace(/\W+/g, '_')}_${day}.csv`, [
      ['No', 'Name', 'Mobile', 'Time in', 'Guide', 'Type'],
      ...present.map((p, i) => [i + 1, p.name, prettyPhone(p.phone), timeOf(p.markedAt, tz), p.guideName, kindOf(p)]),
    ], { bom: true })
  }

  return (
    <div>
      <button type="button" onClick={onClose} className="mb-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-navy hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Back to {residencyName || 'residency'}
      </button>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-semibold leading-tight text-ink">Class attendance</h2>
          <p className="mt-1 text-[14.5px] text-ink-muted">{dayLabel(cls.startsAt, tz)}{cls.title ? ` · ${cls.title}` : ''}</p>
        </div>
        <Button variant="secondary" disabled={!present.length} onClick={exportCsv}><Download size={16} aria-hidden="true" /> Export CSV</Button>
      </div>
      {error && <Alert className="mb-4">{error}</Alert>}
      {!list ? <Skeleton className="h-40 w-full" /> : (
        <Card>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold uppercase tracking-label text-ink-muted">{present.length} present</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-[12px] font-semibold text-ink-soft">Live</span>
          </div>
          {present.length === 0 ? <p className="py-4 text-[14.5px] text-ink-muted">Nobody has been marked present yet.</p> : (
            <ul className="divide-y divide-line/70">
              {present.map((p, i) => (
                <li key={p.userId} className="flex items-start gap-3 py-3">
                  <span className="w-6 shrink-0 pt-0.5 text-right text-[13px] tabular-nums text-ink-muted">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="user-text min-w-0 truncate text-[15.5px] font-semibold text-ink">{p.name}</p>
                      <span className="shrink-0 text-[13.5px] font-semibold tabular-nums text-ink-soft">{timeOf(p.markedAt, tz) || '·'}</span>
                    </div>
                    {p.phone ? (
                      <a href={`tel:${p.phone.replace(/\s/g, '')}`} className="mt-0.5 inline-flex items-center gap-1.5 text-[14px] text-navy hover:underline"><Phone size={13} aria-hidden="true" />{prettyPhone(p.phone)}</a>
                    ) : canManage && <p className="mt-0.5 text-[13.5px] text-ink-muted">No mobile number</p>}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {p.guideName && <Badge tone="neutral" size="sm">Guide: {p.guideName}</Badge>}
                      {p.isVisitor && <Badge tone="saffron" size="sm">Visitor{p.homeResidency ? ` · ${p.homeResidency}` : ''}</Badge>}
                      {p.source === 'new-member' && <Badge tone="gold" size="sm">New member</Badge>}
                      {p.flagged && <Badge tone="warning" size="sm">Far from centre{p.distanceM ? ` · ${p.distanceM >= 1000 ? `${(p.distanceM / 1000).toFixed(1)} km` : `${p.distanceM} m`}` : ''}</Badge>}
                    </div>
                  </div>
                  {canManage && <Button size="icon" variant="ghost" aria-label={`Remove ${p.name}`} disabled={busy} onClick={() => change('removeClassAttendance', p.userId)}><Trash2 size={16} /></Button>}
                </li>
              ))}
            </ul>
          )}
          {canManage && (
            <div className="mt-5 flex gap-2 border-t border-line/80 pt-4">
              <Select aria-label="Add a member" value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Add someone…</option>
                {options.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </Select>
              <Button disabled={!pick} loading={busy} onClick={() => change('markClassAttendanceManual', pick)}><UserPlus size={16} aria-hidden="true" /> Add</Button>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

export default AttendanceView
