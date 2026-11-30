import { useState } from 'react'
import { doc, updateDoc } from '../../../lib/pgstore'
import { db } from '../../../lib/firebase'
import { useAuth } from '../../../hooks/useAuth'

/**
 * A guide taking on a member who has no guide yet. Writes only the guide
 * fields (the server lets the team set these on a member's profile).
 * `taken` remembers ids claimed this session so the card leaves the queue at once.
 */
export const useClaimMember = (guideId) => {
  const { user: me } = useAuth()
  const [busy, setBusy] = useState('')
  const [taken, setTaken] = useState(() => new Set())
  const [error, setError] = useState('')

  const claim = async (member) => {
    const guide = guideId || me?.uid
    if (!guide) return
    setError('')
    setBusy(member.id)
    try {
      const own = guide === me?.uid
      await updateDoc(doc(db, 'users', member.id), {
        guideId: guide,
        guideName: own ? (me.name || me.displayName || 'Guide') : '',
        guidePhone: own ? (me.phone || '') : '',
      })
      setTaken((s) => new Set(s).add(member.id))
    } catch (e) {
      setError(e.message || 'Could not assign this member. Try again.')
    } finally {
      setBusy('')
    }
  }

  return { claim, busy, taken, error, clearError: () => setError('') }
}
