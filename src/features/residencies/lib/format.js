import { dayLabel, timeLabel } from '../../checkin/lib/format'

export { dayLabel, timeLabel }
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** "Sunday, 16 Aug · 5:30 pm" */
export const classWhen = (cls, tz) => `${dayLabel(cls.startsAt, tz)} · ${timeLabel(cls.startsAt, tz)}`

/** The permanent address printed in a residency's QR. */
export const checkinUrl = (slug) => `${typeof window === 'undefined' ? '' : window.location.origin}/a/${slug}`

/** Only classes that have started (or start within hours) can have attendance to show or fix. */
export const hasStarted = (cls) => new Date(cls.startsAt).getTime() - Date.now() < 6 * 3600 * 1000

export const STATUS_LABEL = { scheduled: 'Scheduled', cancelled: 'Cancelled', rescheduled: 'Moved' }
