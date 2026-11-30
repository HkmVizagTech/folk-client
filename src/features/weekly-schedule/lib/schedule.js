const IST = 'Asia/Kolkata'

/** Monday first, because that is how a week reads on a timetable. `id` is JS getDay() (Sunday = 0). */
export const DAYS = [
  { id: 1, name: 'Monday', short: 'Mon' },
  { id: 2, name: 'Tuesday', short: 'Tue' },
  { id: 3, name: 'Wednesday', short: 'Wed' },
  { id: 4, name: 'Thursday', short: 'Thu' },
  { id: 5, name: 'Friday', short: 'Fri' },
  { id: 6, name: 'Saturday', short: 'Sat' },
  { id: 0, name: 'Sunday', short: 'Sun' },
]
export const dayName = (id) => DAYS.find((d) => d.id === id)?.name || ''

const WEEKDAY_ID = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** "17:30" -> "5:30 PM" */
export const to12 = (hhmm) => {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm || '')
  if (!m) return ''
  const h = Number(m[1])
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`
}

export const timeRange = (p) => (p.endTime ? `${to12(p.time)} – ${to12(p.endTime)}` : to12(p.time))

const minutesOf = (hhmm) => {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm || '')
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0
}

/** Weekday (0-6) and minutes since midnight in India time. */
export const istNow = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: IST, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (t) => parts.find((p) => p.type === t)?.value
  return { day: WEEKDAY_ID[get('weekday')], minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

export const isShown = (p) => p.active !== false
export const sortByTime = (list) => list.slice().sort((a, b) => minutesOf(a.time) - minutesOf(b.time))

/** The week as seven rows, each with its programmes in time order. Hidden programmes are left out unless asked for. */
export const byDay = (programs, { includeHidden = false } = {}) =>
  DAYS.map((d) => ({ ...d, items: sortByTime(programs.filter((p) => p.day === d.id && (includeHidden || isShown(p)))) }))

/** The next programme to start, and how many days away it is (0 = later today). */
export const nextUp = (programs, now = new Date()) => {
  const { day, minutes } = istNow(now)
  let best = null
  for (const p of programs.filter(isShown)) {
    let inDays = (p.day - day + 7) % 7
    if (inDays === 0 && minutesOf(p.time) <= minutes) inDays = 7
    const key = inDays * 1440 + minutesOf(p.time)
    if (!best || key < best.key) best = { program: p, inDays, key }
  }
  return best && { program: best.program, inDays: best.inDays }
}

export const whenLabel = (inDays, p) => (inDays === 0 ? 'Today' : inDays === 1 ? 'Tomorrow' : dayName(p.day))

export const BLANK = { title: '', day: 0, time: '17:00', endTime: '', location: '', host: '', description: '', active: true }

/** Form -> the document the server policy accepts (empty optionals are left out). */
export const toDoc = (f) => {
  const doc = { title: f.title.trim(), day: Number(f.day), time: f.time, active: f.active !== false }
  if (f.endTime) doc.endTime = f.endTime
  for (const k of ['location', 'host', 'description']) if (f[k] && f[k].trim()) doc[k] = f[k].trim()
  return doc
}

export const validate = (f) => {
  if (!f.title.trim()) return 'Give the program a title.'
  if (!/^\d{2}:\d{2}$/.test(f.time || '')) return 'Choose a start time.'
  if (f.endTime && minutesOf(f.endTime) <= minutesOf(f.time)) return 'The end time must be after the start time.'
  return ''
}
