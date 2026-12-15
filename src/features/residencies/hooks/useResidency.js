import { useCallback, useEffect, useRef, useState } from 'react'
import { callApi } from '../../../lib/api'

/**
 * One residency's overview (rules, upcoming classes, recent attendance) plus the actions on it.
 * `act(fn, payload)` calls a server function, reloads the overview and returns its result (null on failure, with
 * `actionError` set). The server decides what the caller may do; `data.canManage` only hides buttons.
 */
export const useResidency = (residencyId) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const live = useRef(true)
  useEffect(() => { live.current = true; return () => { live.current = false } }, [])

  const load = useCallback(async () => {
    try {
      const r = await callApi('getResidencyOverview', { residencyId })
      if (live.current) { setData(r); setError('') }
    } catch (e) { if (live.current) setError(e.message || 'Could not load this residency') } finally { if (live.current) setLoading(false) }
  }, [residencyId])

  useEffect(() => { setLoading(true); setData(null); load() }, [load])

  const act = useCallback(async (fn, payload) => {
    setBusy(true); setActionError('')
    try {
      const r = await callApi(fn, payload)
      await load()
      return r || true
    } catch (e) { setActionError(e.message || 'That did not work. Please try again.'); return null } finally { if (live.current) setBusy(false) }
  }, [load])

  return { data, loading, error, busy, actionError, clearError: () => setActionError(''), act, reload: load }
}
