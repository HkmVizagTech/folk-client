import React, { useMemo, useState } from 'react'
import { Phone, Search } from 'lucide-react'
import { Modal } from '../../../components/ui'
import { toDate } from '../../../lib/dates'

const when = (v) => { const d = toDate(v); return d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '' }

const Row = ({ r }) => (
  <li className="rounded-2xl bg-saffron-50 p-3.5">
    <div className="flex items-start justify-between gap-3">
      <p className="user-text min-w-0 text-[15px] font-semibold leading-snug text-ink">{r.title}</p>
      {r.phone && (
        <a href={`tel:${String(r.phone).replace(/\s/g, '')}`} aria-label={`Call ${r.title}`} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-navy"><Phone size={15} aria-hidden="true" /></a>
      )}
    </div>
    {r.chips.length > 0 && (
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {r.chips.map((c, i) => <li key={i} className="user-text rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-ink-soft">{c}</li>)}
      </ul>
    )}
  </li>
)

/** Turns a member into a detail row: who they are, their stage and guide, last japa and when they joined. */
export const memberRow = (m, extra = []) => ({
  key: m.id,
  title: m.displayName,
  phone: m.phone,
  chips: [
    m.stage && `Stage: ${m.stage}`,
    m.guideName ? `Guide: ${m.guideName}` : 'No guide yet',
    m.lastSadhanaDate ? `Last japa ${m.lastSadhanaDate}` : 'No japa logged',
    when(m.createdAt) && `Joined ${when(m.createdAt)}`,
    ...extra,
  ].filter(Boolean),
})

/** The people (or check-ins) behind a Reports number, listed with their details and searchable. */
const ReportDetailModal = ({ open, title, description, rows, onClose }) => {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return needle ? rows.filter((r) => `${r.title} ${r.chips.join(' ')}`.toLowerCase().includes(needle)) : rows
  }, [rows, q])
  return (
    <Modal open={open} onClose={() => { setQ(''); onClose() }} title={title} description={description} size="lg">
      {rows.length > 6 && (
        <label className="relative mb-4 block">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, guide, stage…" aria-label="Search the list" className="h-12 w-full rounded-full bg-saffron-50 pl-11 pr-4 text-[15px] outline-none focus:ring-2 focus:ring-navy/30" />
        </label>
      )}
      {shown.length === 0 ? (
        <p className="rounded-2xl bg-sand px-4 py-8 text-center text-[14px] text-ink-muted">{rows.length ? 'No one matches that search.' : 'Nobody here yet.'}</p>
      ) : (
        <ul className="space-y-2.5">{shown.map((r) => <Row key={r.key} r={r} />)}</ul>
      )}
    </Modal>
  )
}

export default ReportDetailModal
