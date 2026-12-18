import { tierOf } from './tiers'
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)

/**
 * What one trip registration has paid so far and what is left.
 *   online = every payment the server verified for it (a `payments` doc that is completed AND verified)
 *   cash   = the amount staff recorded (an old record with no amount meant the whole fee)
 * Money is only ever "in" when the server or staff wrote it; nothing here trusts the browser.
 */
export const ledgerOf = (reg, payments = []) => {
  const total = num(reg?.amountDue)
  const seen = new Set()
  let online = 0
  ;(payments || []).forEach((p) => {
    if (!p || p.status !== 'completed' || p.verified !== true) return
    const key = String(p.id || p.orderId || '')
    if (!key || seen.has(key)) return
    const forThis = p.tripRegistrationId ? p.tripRegistrationId === reg?.id : String(p.id) === String(reg?.paymentOrderId)
    if (!forThis) return
    seen.add(key)
    online += num(p.amount)
  })
  const cash = reg?.cashCollected === true ? (num(reg.cashAmount) > 0 ? num(reg.cashAmount) : total) : 0
  const paid = online + cash
  return { total, online, cash, paid, balance: Math.max(0, total - paid), settled: total > 0 && paid >= total, part: paid > 0 && paid < total }
}

/** The reservation (advance) for this registration, never above the fee. */
export const reservationOf = (trip, reg) => {
  const seats = parseInt(reg?.seats, 10) || 1
  const price = tierOf(trip, reg?.tier)?.price ?? num(trip?.price)
  const advance = num(trip?.advanceAmount)
  return advance > 0 ? Math.min(advance * seats, price * seats) : price * seats
}

export const OFFLINE_METHODS = [
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'gpay', label: 'Google Pay' },
  { id: 'paytm', label: 'Paytm' },
  { id: 'upi', label: 'Other UPI' },
  { id: 'bank', label: 'Bank transfer' },
  { id: 'cash', label: 'Cash' },
]
const ONLINE_LABEL = { upi: 'UPI', card: 'Card', netbanking: 'Net banking', wallet: 'Wallet', emi: 'EMI', payment_link: 'Payment link', paylater: 'Pay later' }
const atMs = (v) => {
  if (!v) return 0
  if (typeof v.toDate === 'function') return v.toDate().getTime()
  const t = new Date(v).getTime()
  return Number.isNaN(t) ? 0 : t
}

/**
 * Every payment that makes up a registration's "paid" figure, oldest first: what the member paid online (Razorpay)
 * and what staff recorded by hand (cash, PhonePe, bank). Each carries when, how and the reference (UTR / payment id)
 * so a line can be matched to a bank or PhonePe statement. Same filter as ledgerOf, so the lines add up to `paid`.
 */
export const paymentEntries = (reg, payments = []) => {
  const out = []
  const seen = new Set()
  ;(payments || []).forEach((p) => {
    if (!p || p.status !== 'completed' || p.verified !== true) return
    const key = String(p.id || p.orderId || '')
    if (!key || seen.has(key)) return
    const forThis = p.tripRegistrationId ? p.tripRegistrationId === reg?.id : String(p.id) === String(reg?.paymentOrderId)
    if (!forThis) return
    seen.add(key)
    const refs = []
    if (p.utr) refs.push({ label: 'UTR', value: p.utr })
    if (p.paymentId) refs.push({ label: 'Payment ID', value: p.paymentId })
    if (p.vpa) refs.push({ label: 'UPI ID', value: p.vpa })
    out.push({ key, kind: 'online', amount: num(p.amount), at: atMs(p.capturedAt || p.createdAt), method: ONLINE_LABEL[p.method] || (p.method ? String(p.method) : 'Online'), via: 'Razorpay', refs })
  })
  const log = Array.isArray(reg?.cashLog) ? reg.cashLog : []
  log.forEach((c, i) => {
    const m = OFFLINE_METHODS.find((x) => x.id === c.method)
    out.push({ key: `off-${i}`, kind: 'offline', amount: num(c.amount), at: atMs(c.at), method: m ? m.label : 'Cash', via: 'Recorded by staff', by: c.byName || '', note: c.note || '', refs: c.ref ? [{ label: 'UTR / Ref', value: c.ref }] : [] })
  })
  const logged = log.reduce((n, c) => n + num(c.amount), 0)
  const cash = reg?.cashCollected === true ? (num(reg.cashAmount) > 0 ? num(reg.cashAmount) : num(reg.amountDue)) : 0
  if (cash - logged > 0) out.push({ key: 'off-earlier', kind: 'offline', amount: cash - logged, at: atMs(reg?.cashCollectedAt), method: 'Cash', via: 'Recorded by staff', refs: [] })
  return out.sort((a, b) => a.at - b.at)
}
