import { useMemo, useState } from 'react'
import { db } from '../../../lib/firebase'
// Postgres-backed shim, NOT the real Firebase SDK (see useFirestore).
import { updateDoc, doc, serverTimestamp } from '../../../lib/pgstore'
import { useAuth } from '../../../hooks/useAuth'
import { useFirestore } from '../../../hooks/useFirestore'
import { grantedModules, NO_TRIPS } from '../../../lib/access/modules'
import { DEFAULT_IDS } from '../lib/descriptions'

const DEMO = [
  { id: 'dev-1', name: 'Ananda Rao', role: 'devotee', phone: '+91 90000 11111', modules: null },
  { id: 'dev-2', name: 'Bhavya Reddy', role: 'devotee', phone: '+91 90000 22222', modules: [...DEFAULT_IDS, 'trips'] },
  { id: 'dev-3', name: 'Charan Kumar', role: 'volunteer', phone: '+91 90000 33333', modules: [...DEFAULT_IDS, 'courses', 'hostels'] },
  { id: 'dev-4', name: 'Divya Sharma', role: 'devotee', phone: '+91 90000 44444', modules: ['events'] },
  { id: 'dev-5', name: 'Govind Das', role: 'folks_head', phone: '+91 90000 55555', modules: null },
]

/**
 * Members plus the module list an admin has granted each. Writes are
 * optimistic and roll back if the server refuses. In the local `?devUser=`
 * preview there is no signed-in backend session, so it works on sample data.
 */
export const useAccessGrants = () => {
  const { user } = useAuth()
  const preview = String(user?.uid || '').startsWith('dev-')
  const { data, loading } = useFirestore(preview ? null : 'users')
  const [demo, setDemo] = useState(DEMO)
  const [overrides, setOverrides] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')

  const members = useMemo(() => {
    const rows = preview ? demo : (data || [])
    return rows
      .map((u) => {
        const modules = overrides[u.id] !== undefined ? overrides[u.id] : u.modules
        const display = String(u.name || u.fullName || u.displayName || 'Unnamed').trim()
        return { ...u, displayName: display, modules, granted: grantedModules({ ...u, modules }), customised: Array.isArray(modules) }
      })
      .sort((a, b) => a.displayName.localeCompare(b.displayName))
  }, [preview, demo, data, overrides])

  const write = async (member, value, failure) => {
    setError('')
    setOverrides((o) => ({ ...o, [member.id]: value }))
    setSavingId(member.id)
    try {
      if (preview) setDemo((rows) => rows.map((r) => (r.id === member.id ? { ...r, modules: value } : r)))
      else await updateDoc(doc(db, 'users', member.id), { modules: value, updatedAt: serverTimestamp() })
    } catch (e) {
      setOverrides((o) => ({ ...o, [member.id]: member.modules }))
      setError(e?.code === 'permission-denied' ? 'Only an admin can change module access.' : failure)
    } finally {
      setSavingId(null)
    }
  }

  const setModules = (member, next) => {
    const list = [...new Set(next)].filter((id) => id !== NO_TRIPS)
    write(member, list.includes('trips') ? list : [...list, NO_TRIPS], 'Could not save. Please try again.')
  }
  // Back to role defaults: the field is cleared, not set to the default list.
  const reset = (member) => write(member, null, 'Could not reset. Please try again.')

  return { members, loading: preview ? false : loading, preview, savingId, error, setModules, reset }
}
