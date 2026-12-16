import { useEffect, useState } from 'react'
import { doc, getDoc } from './pgstore'
import { db } from './firebase'

/**
 * One editable section of the public website (`programs`, `gallery`, `residency`), set by the super admin.
 * `data` is null until an admin has saved something, so the built-in wording keeps showing by default.
 * Reading is public (no sign-in needed).
 */
export const useSiteContent = (id) => {
  const [state, setState] = useState({ data: null, loading: true })
  useEffect(() => {
    let alive = true
    getDoc(doc(db, 'site_content', id))
      .then((snap) => { if (alive) setState({ data: snap.exists() ? snap.data() : null, loading: false }) })
      .catch(() => { if (alive) setState({ data: null, loading: false }) })
    return () => { alive = false }
  }, [id])
  return state
}
