import { Banknote, Clock, CreditCard, HandCoins, Loader2, XCircle } from 'lucide-react'
import { toNumber } from './format'
import { ledgerOf, paymentEntries } from '../../trips/lib/ledger'

/* Five resolved states plus a transient "checking". Online and cash differ in
 * hue AND icon so staff reconciling a cash box can tell them apart at a glance.
 * `settled` means money is genuinely in hand: only a verified payments doc
 * (online) or the staff-written cashCollected attestation (cash) sets it. */
export const PAY_STATES = {
  online_paid: { label: 'Online paid', rail: 'online', settled: true, tone: 'success', dot: 'bg-emerald-500', icon: CreditCard },
  online_pending: { label: 'Online pending', rail: 'online', settled: false, tone: 'warning', dot: 'bg-amber-400', icon: Clock },
  cash_collected: { label: 'Paid · offline', rail: 'cash', settled: true, tone: 'cash', dot: 'bg-teal-500', icon: Banknote },
  cash_pending: { label: 'Cash pending', rail: 'cash', settled: false, tone: 'orange', dot: 'bg-orange-400', icon: HandCoins },
  part_online: { label: 'Part paid · online', rail: 'online', settled: false, tone: 'warning', dot: 'bg-amber-400', icon: CreditCard },
  part_cash: { label: 'Part paid · offline', rail: 'cash', settled: false, tone: 'orange', dot: 'bg-orange-400', icon: Banknote },
  unpaid: { label: 'Unpaid', rail: 'none', settled: false, tone: 'danger', dot: 'bg-rose-400', icon: XCircle },
  checking: { label: 'Checking…', rail: 'none', settled: false, tone: 'neutral', dot: 'bg-line', icon: Loader2 },
}

export const payMeta = (state) => PAY_STATES[state] || PAY_STATES.unpaid

export const indexPayments = (payments) => {
  const map = new Map()
  ;(payments || []).forEach((p) => {
    if (p.id) map.set(String(p.id), p)
    if (p.orderId) map.set(String(p.orderId), p)
  })
  return map
}

/* Resolve one registration into a single payment state.
 *
 * Trust model:
 *   ONLINE money is true only when payments/{orderId} says
 *   status === 'completed' AND verified === true (written by the Razorpay
 *   webhook). `paymentOrderId` on the registration is a devotee-writable
 *   pointer and proves nothing.
 *   CASH money is true only when `cashCollected === true`, which
 *   firestore.rules lets staff write and the devotee never can.
 *   `paymentMode` is declared intent: it decides which ACTION to offer and how
 *   to label a not-yet-paid row, never whether anything is paid. */
export const resolvePayment = (reg, paymentsById, paymentsLoading) => {
  const orderId = reg?.paymentOrderId || null
  const due = toNumber(reg?.amountDue)
  const declared = String(reg?.paymentMode || '').toLowerCase() === 'cash' ? 'cash' : (orderId ? 'online' : '')
  const ledger = ledgerOf(reg, Array.from(new Set(paymentsById.values())))
  const cashDone = ledger.cash > 0

  const base = {
    orderId, declared, cashDone,
    cashAmount: ledger.cash,
    cashAt: reg?.cashCollectedAt || null,
    cashBy: reg?.cashCollectedBy || '',
    onlineAmount: ledger.online,
    paid: ledger.paid, balance: ledger.balance, total: due || ledger.total,
    cashLog: Array.isArray(reg?.cashLog) ? reg.cashLog : [],
    entries: paymentEntries(reg, Array.from(paymentsById.values())),
  }

  // Fully paid: label by how the money arrived (the larger share when it came both ways).
  if (ledger.settled) {
    return ledger.online >= ledger.cash
      ? { ...base, state: 'online_paid', amount: ledger.paid }
      : { ...base, state: 'cash_collected', amount: ledger.paid }
  }
  // Something received, something still owing: a reservation with a balance to collect.
  if (ledger.part) {
    return { ...base, state: ledger.online >= ledger.cash ? 'part_online' : 'part_cash', amount: ledger.paid }
  }
  if (orderId) {
    const p = paymentsById.get(String(orderId))
    if (!p && paymentsLoading) return { ...base, state: 'checking', amount: 0 }
    return { ...base, state: 'online_pending', amount: 0 }
  }
  if (declared === 'cash') return { ...base, state: 'cash_pending', amount: 0 }
  return { ...base, state: 'unpaid', amount: 0 }
}
