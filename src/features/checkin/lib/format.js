const DEFAULT_TZ = 'Asia/Kolkata'

const fmt = (iso, tz, opts) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const format = (zone) => new Intl.DateTimeFormat('en-IN', { timeZone: zone, ...opts }).format(d)
  try { return format(tz || DEFAULT_TZ) } catch { /* unknown zone name */ }
  try { return format(DEFAULT_TZ) } catch { return '' }
}

/** "Sunday, 16 Aug" */
export const dayLabel = (iso, tz) => fmt(iso, tz, { weekday: 'long', day: 'numeric', month: 'short' })
/** "5:30 pm" */
export const timeLabel = (iso, tz) => fmt(iso, tz, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap]m)/i, ' $1').toLowerCase()
/** "Sunday, 16 Aug, 5:30 pm" */
export const whenLabel = (iso, tz) => (iso ? `${dayLabel(iso, tz)}, ${timeLabel(iso, tz)}` : '')
