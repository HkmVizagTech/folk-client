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
