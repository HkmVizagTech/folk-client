import React from 'react'
import Button from '../../../../components/ui/Button'
import { Textarea } from '../../../../components/ui/Field'
import { formatINR, tsToDate } from '../../lib/format'

const Detail = ({ label, tone = 'text-ink-muted', children }) => (
  <p className="user-text">
    <span className={`block text-[12px] font-semibold uppercase tracking-label ${tone}`}>{label}</span>
    {children}
  </p>
)

const when = (ms) => {
  const d = tsToDate(ms)
  if (!d) return 'Date not recorded'
  return `${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })}`
}

/** Every payment as its own line: when, how, how much and the reference to match against a statement. */
const History = ({ entries }) => {
  if (!entries.length) return null
  let run = 0
  return (
    <div className="user-text-box">
      <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-label text-ink-muted">Payments received</span>
      <ol className="space-y-2">
        {entries.map((e, i) => {
          run += e.amount
          return (
            <li key={e.key} className="rounded-2xl border border-line bg-white px-3.5 py-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-semibold text-ink">{i + 1}. {e.method}<span className="ml-1.5 text-[12px] font-normal text-ink-muted">· {e.via}</span></span>
                <span className="whitespace-nowrap text-[15px] font-semibold text-emerald-700">{formatINR(e.amount)}</span>
              </div>
              <p className="text-[13px] text-ink-muted">{when(e.at)}{e.by ? ` · by ${e.by}` : ''} · paid so far {formatINR(run)}</p>
              {e.refs.map((r) => (
                <p key={r.label} className="break-all text-[13px] text-ink-muted"><span className="font-semibold text-ink-soft">{r.label}:</span> <span className="font-mono">{r.value}</span></p>
              ))}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Payment history, traveller notes and the staff-note editor. */
const RegistrationDetails = ({ reg, pay, expanded, busy, actions }) => (
  <div className="grid grid-cols-1 gap-4 text-[14px] text-ink-muted user-text-box lg:grid-cols-2">
    <div className="space-y-2.5 user-text-box">
      <History entries={pay.entries || []} />
      {!(pay.entries || []).length && pay.orderId && <Detail label="Razorpay order"><span className="font-mono">{pay.orderId}</span></Detail>}
      {reg.travellerNotes && <Detail label="Traveller note">{reg.travellerNotes}</Detail>}
      {reg.emergencyContact && <Detail label="Emergency contact">{reg.emergencyContact}</Detail>}
      {!expanded && reg.staffNotes && <Detail label="Staff note">{reg.staffNotes}</Detail>}
    </div>
    {expanded && (
      <div className="space-y-2 user-text-box">
        <label htmlFor={`note-${reg.id}`} className="block text-[14px] font-semibold text-ink">Staff note</label>
        <Textarea
          id={`note-${reg.id}`} rows={2} value={actions.noteDrafts[reg.id] ?? (reg.staffNotes || '')}
          onChange={(e) => actions.editNote(reg.id, e.target.value)}
          placeholder="Seat allotted in bus 2, balance due on departure…" className="min-h-[72px] resize-none"
        />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" className="min-h-[44px]" loading={busy} onClick={() => actions.saveNote(reg)}>Save note</Button>
          <Button size="sm" variant="secondary" className="min-h-[44px]" onClick={actions.closeNote}>Close</Button>
        </div>
      </div>
    )}
  </div>
)

export default RegistrationDetails
