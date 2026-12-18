import React from 'react'
import Modal from '../../../../components/ui/Modal'
import Button from '../../../../components/ui/Button'
import { formatINR, tsToDate } from '../../lib/format'

const when = (ms) => {
  const d = tsToDate(ms)
  if (!d) return 'Date not recorded'
  return `${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })}`
}

/** Every payment as its own line: when, how, how much and the reference to match against a statement. */
const PaymentHistoryList = ({ entries }) => {
  let run = 0
  return (
    <div className="user-text-box">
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

/** Every payment a registration has received, opened from the history icon in its row. */
const PaymentHistoryModal = ({ reg, pay, onClose }) => (
  <Modal
    open={!!reg} onClose={onClose} size="md" title="Payment history"
    footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
  >
    {reg && (
      <div className="space-y-3">
        <p className="text-[15px] text-ink-muted user-text">
          <strong className="text-ink">{reg.userName || 'This devotee'}</strong> · {reg.tripTitle || 'Yatra'}<br />
          Paid <strong className="text-emerald-700">{formatINR(pay.paid)}</strong> of {formatINR(pay.total)}
          {pay.balance > 0 ? <> · <strong className="text-orange-600">{formatINR(pay.balance)}</strong> pending</> : null}
        </p>
        {(pay.entries || []).length
          ? <PaymentHistoryList entries={pay.entries} />
          : <p className="rounded-2xl bg-paper-dark px-4 py-6 text-center text-[14px] text-ink-muted">No payment received yet.</p>}
      </div>
    )}
  </Modal>
)

export default PaymentHistoryModal
