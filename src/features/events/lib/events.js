export const ATTENDING = 'Attending'
export const DECLINED = 'Not Attending'
export const CANCELLED = 'Cancelled'

// Which head-count on the event each answer belongs to. `Cancelled` is a
// withdrawal, so it is deliberately absent: it sits in neither count.
export const COUNTER_FIELD = { [ATTENDING]: 'attendingCount', [DECLINED]: 'declinedCount' }

export const CATEGORIES = ['All', 'Weekly Program', 'Retreats', 'Kirtans', 'Festivals', 'Yatras', 'Seminars', 'Other']

const IST = 'Asia/Kolkata'

const timeOf = (event) => {
  const t = new Date(event.dateISO || event.date).getTime()
  return Number.isNaN(t) ? 0 : t
}

export const sortByDate = (events) => events.slice().sort((a, b) => timeOf(a) - timeOf(b))

/** Calendar-tile pieces in IST, or null when the event has no machine-readable date. */
export const dateParts = (event) => {
  const d = new Date(event.dateISO)
  if (!event.dateISO || Number.isNaN(d.getTime())) return null
  const fmt = (opts) => d.toLocaleString('en-IN', { timeZone: IST, ...opts })
  return {
    month: fmt({ month: 'short' }),
    day: fmt({ day: 'numeric' }),
    weekday: fmt({ weekday: 'short' }),
    time: fmt({ hour: 'numeric', minute: '2-digit' }),
  }
}

// `??` not `||`: 0 is a real answer once the last attendee can withdraw, and
// `||` would fall through to the number staff typed at creation.
export const expectedCount = (event) => event.attendingCount ?? event.attendees ?? 0

const DEFAULT_HOURS = 2
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const span = (event) => {
  const start = new Date(event.dateISO || event.date)
  if (Number.isNaN(start.getTime())) return null
  const end = event.endISO ? new Date(event.endISO) : new Date(start.getTime() + DEFAULT_HOURS * 3600e3)
  return { start, end: Number.isNaN(end.getTime()) ? new Date(start.getTime() + DEFAULT_HOURS * 3600e3) : end }
}
const icsText = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')

/** Google Calendar "create event" link, or null when the event has no real date. */
export const googleCalendarUrl = (event) => {
  const range = span(event)
  if (!range) return null
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title || 'FOLK event',
    dates: `${stamp(range.start)}/${stamp(range.end)}`,
    details: event.description || '',
    location: event.location || '',
  })
  return `https://calendar.google.com/calendar/render?${p}`
}

/** A one-event .ics file body (works for Apple and Outlook calendars), or null without a date. */
export const buildIcs = (event) => {
  const range = span(event)
  if (!range) return null
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FOLK Vizag//Events//EN', 'BEGIN:VEVENT',
    `UID:${event.id || stamp(range.start)}@folkvizag`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(range.start)}`,
    `DTEND:${stamp(range.end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `DESCRIPTION:${icsText(event.description)}`,
    `LOCATION:${icsText(event.location)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
}

/** WhatsApp share link with a short, readable invite. */
export const whatsappShareUrl = (event) => {
  const parts = dateParts(event)
  const when = parts ? `${parts.weekday}, ${parts.day} ${parts.month} at ${parts.time}` : event.date
  const lines = [`*${event.title}*`, when, event.location, 'Join us at FOLK Vizag (HKM Vizag youth club).'].filter(Boolean)
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`
}
