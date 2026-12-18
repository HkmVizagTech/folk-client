'use client'

import { useEffect } from 'react'
import { callApi } from '../../lib/api'

const BEAT_MS = 4 * 60 * 1000
const FLAG = 'folk:activity-session'

/** Tells the server this member has the app open (once per browser session, then every few minutes while visible). Renders nothing. */
const ActivityPing = ({ uid }) => {
  useEffect(() => {
    if (!uid) return undefined
    let last = 0
    const ping = (newSession) => {
      last = Date.now()
      callApi('recordActivity', { newSession }).catch(() => {})
    }
    let fresh = false
    try { fresh = !sessionStorage.getItem(FLAG); sessionStorage.setItem(FLAG, '1') } catch { /* private mode */ }
    ping(fresh)
    const timer = setInterval(() => { if (document.visibilityState === 'visible') ping(false) }, BEAT_MS)
    const onVisible = () => { if (document.visibilityState === 'visible' && Date.now() - last > BEAT_MS / 2) ping(false) }
    document.addEventListener('visibilitychange', onVisible)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVisible) }
  }, [uid])
  return null
}

export default ActivityPing
