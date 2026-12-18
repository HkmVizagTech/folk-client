import { useState } from 'react'
import { doc, updateDoc } from '../../../lib/pgstore'
import { db } from '../../../lib/firebase'
import { useAuth } from '../../../hooks/useAuth'

/**
 * A guide taking on a member who has no guide yet. Writes only the guide
 * fields (the server lets the team set these on a member's profile).
 * `taken` remembers ids claimed this session so the card leaves the queue at once.
 */
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
// The guide a member typed in the app ("Keshav Kripa Dasa") is the one who should get them, not whoever taps the button.
const guideNamed = (name, staff) => {
  const want = norm(name)
  const hits = want ? staff.filter((s) => norm(s.name || s.fullName) === want || norm(s.displayName) === want) : []
  return hits.length === 1 ? hits[0] : null
}

export const useClaimMember = (guideId, staff = []) => {
  const { user: me } = useAuth()
  const [busy, setBusy] = useState('')
  const [taken, setTaken] = useState(() => new Set())
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const claim = async (member, chosenId) => {
    const isAdmin = me?.role === 'admin'
    const picked = isAdmin && chosenId ? (staff.find((s) => s.id === chosenId) || (chosenId === me?.uid ? { id: me.uid } : null)) : null   // an admin picks the guide on the card
    const named = !picked && isAdmin ? guideNamed(member.spiritualGuideName, staff) : null   // only an admin may hand a member to another guide
    const guide = picked?.id || named?.id || guideId || me?.uid
    if (!guide) return
    setError(''); setNotice('')
    setBusy(member.id)
    try {
      const own = guide === me?.uid
      const target = picked || named || staff.find((s) => s.id === guide)
      await updateDoc(doc(db, 'users', member.id), {
        guideId: guide,
        guideName: own ? (me.name || me.displayName || 'Guide') : (target?.displayName || ''),
        guidePhone: own ? (me.phone || '') : (target?.phone || ''),
      })
      setTaken((s) => new Set(s).add(member.id))
      setNotice(`${member.displayName || member.name || 'Member'} is now guided by ${own ? 'you' : (target?.displayName || 'that guide')}. Find them under All members${own ? '' : ' for that guide'}.`)
    } catch (e) {
      setError(e.message || 'Could not assign this member. Try again.')
    } finally {
      setBusy('')
    }
  }

  return { claim, busy, taken, error, notice, clearError: () => setError('') }
}
