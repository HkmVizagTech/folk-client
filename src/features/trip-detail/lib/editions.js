import { isCompletedTrip, parseISO, todayISO } from '../../trips/lib/format'

const YEAR = /\b(19|20)\d{2}\b/g

/** The name every edition of one yatra shares: the admin's "series", else the title minus years. */
export const seriesKeyOf = (trip) => String(trip?.series || trip?.title || '')
  .toLowerCase().replace(/\(copy[^)]*\)/g, '').replace(YEAR, '').replace(/[^a-z0-9]+/g, ' ').trim()

const yearOf = (trip) => parseISO(trip.startDate)?.y || parseISO(trip.endDate)?.y || null

/**
 * Every run of this yatra (same series), newest first, and what the history adds up to.
 * Drafts and cancelled runs are left out for visitors.
 */
export const getEditions = (allTrips, trip, isStaff) => {
  if (!trip) return { editions: [], timesGone: 0, travellers: 0, next: null, photos: [] }
  const key = seriesKeyOf(trip)
  const today = todayISO()
  const editions = (allTrips || [])
    .filter((t) => t.id === trip.id || (key && seriesKeyOf(t) === key))
    .filter((t) => t.id === trip.id || isStaff || !['draft', 'cancelled'].includes((t.status || '').toLowerCase()))
    .map((t) => ({ ...t, done: isCompletedTrip(t, today), year: yearOf(t) }))
    .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))

  const past = editions.filter((e) => e.done && (e.status || '').toLowerCase() !== 'cancelled')
  const next = editions
    .filter((e) => !e.done && e.id !== trip.id && e.registrationOpen !== false)
    .sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999'))[0] || null

  const seen = new Set()
  const photos = past
    .flatMap((e) => [e.coverImage, ...(Array.isArray(e.gallery) ? e.gallery : [])].filter(Boolean).map((src) => ({ src, edition: e })))
    .filter((p) => typeof p.src === 'string' && !seen.has(p.src) && seen.add(p.src))

  return {
    editions,
    timesGone: past.length,
    travellers: past.reduce((sum, e) => sum + (Number(e.seatsTaken) || 0), 0),
    next,
    photos,
  }
}

/** 'Vrindavan, Uttar Pradesh' -> 'Vrindavan'. */
export const placeOf = (trip) => String(trip?.location || trip?.title || 'this place').split(',')[0].trim()
