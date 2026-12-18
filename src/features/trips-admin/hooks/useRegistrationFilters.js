import { useMemo, useState } from 'react'
import { filterRegistrations, summarizeRegistrations } from '../lib/registrations'

export const useRegistrationFilters = (registrations, resolve) => {
  const [trip, setTrip] = useState('all')
  const [status, setStatus] = useState('all')
  const [method, setMethod] = useState('all')
  const [search, setSearch] = useState('')
  const [guide, setGuide] = useState('all')

  const filtered = useMemo(
    () => filterRegistrations(registrations, { trip, status, method, search, guide }, resolve),
    [registrations, trip, status, method, search, guide, resolve],
  )
  const summary = useMemo(() => summarizeRegistrations(filtered, resolve), [filtered, resolve])

  // The guides that have at least one registration, so the filter never offers an empty choice.
  const guides = useMemo(() => {
    const map = new Map()
    ;(registrations || []).forEach((r) => { if (r._guideId || r._guideName) map.set(r._guideId || r._guideName, r._guideName || 'Guide') })
    return [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
  }, [registrations])

  const active = trip !== 'all' || status !== 'all' || method !== 'all' || guide !== 'all' || !!search
  const clear = () => { setTrip('all'); setStatus('all'); setMethod('all'); setSearch(''); setGuide('all') }

  return { trip, setTrip, status, setStatus, method, setMethod, search, setSearch, guide, setGuide, guides, filtered, summary, active, clear }
}
