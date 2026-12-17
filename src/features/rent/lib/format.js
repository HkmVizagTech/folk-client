export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const monthLabel = (ym) => { const [y, m] = String(ym || '').split('-').map(Number); return m ? `${MONTHS[m - 1]} ${y}` : '' }
export const dayLabel = (iso) => {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00+05:30`)
  return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d)
}

export const STATUS = {
  paid: { label: 'Paid', tone: 'success' },
  due: { label: 'Due', tone: 'warning' },
  upcoming: { label: 'Upcoming', tone: 'neutral' },
  overdue: { label: 'Overdue', tone: 'danger' },
}

/** "3 days left" / "due today" / "5 days late" for an unpaid bill. */
export const dueWords = (b) => {
  if (!b || b.status === 'paid') return ''
  const n = b.daysToDue
  if (n === 0) return 'Due today'
  if (n > 0) return `${n} ${n === 1 ? 'day' : 'days'} left`
  return `${-n} ${-n === 1 ? 'day' : 'days'} late`
}

const digits = (p) => String(p || '').replace(/\D/g, '')
export const telHref = (p) => (digits(p) ? `tel:+${digits(p).length === 10 ? '91' : ''}${digits(p)}` : '')
export const waHref = (p, message) => {
  const d = digits(p)
  if (!d) return ''
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
export const reminderText = (name, bill, residencyName) =>
  `Hare Krishna ${name} 🙏 Your rent of ${inr(bill.balance)} for ${residencyName || 'the FOLK residency'} ${bill.status === 'overdue' ? 'was due on' : 'is due on'} ${dayLabel(bill.dueDate)}. Please pay your guide and let them know. Thank you!`
