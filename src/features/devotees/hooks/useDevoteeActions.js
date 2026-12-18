import { useState } from 'react'
import { db } from '../../../lib/firebase'
// Postgres-backed shim, NOT the real Firebase SDK (see useFirestore).
import { setDoc, updateDoc, deleteDoc, doc, serverTimestamp } from '../../../lib/pgstore'
import { callApi } from '../../../lib/api'
import { errorText } from '../lib/errors'

const rand = (n = 6) => Math.random().toString(36).slice(2, 2 + n).toUpperCase()

/**
 * Writes for the devotee list. Only an admin may set/change `role`
 * (firestore.rules enforce it too); a folks_head's payload never carries it.
 */
export const useDevoteeActions = ({ isAdmin, user }) => {
  const [pageError, setPageError] = useState('')

  const guarded = async (action, fallback) => {
    setPageError('')
    try {
      return await action()
    } catch (error) {
      console.error(fallback, error)
      setPageError(errorText(error, fallback))
      return undefined
    }
  }

  const save = async (form, editing, guide) => {
    // Residency, guide and "residencies they run" are placed through the server, which checks who may do what.
    const { role, residencyId, guideId, managedResidencyIds, phoneLogin, ...rest } = form
    // Only an admin can let a guide sign in with their mobile number (the server refuses it from anyone else).
    const payload = isAdmin ? { role, ...rest, ...(role === 'folks_head' ? { phoneLogin: phoneLogin !== false } : {}) } : rest
    let uid = editing?.id
    if (editing) {
      await updateDoc(doc(db, 'users', editing.id), { ...payload, updatedAt: serverTimestamp() })
    } else {
      // A staff-entered record for someone who has not signed in yet. The id is
      // self-assigned and stored as `uid` too so doc.id === doc.uid like every
      // signed-up profile; the `manual_` prefix keeps it from colliding with a
      // real auth uid, so nobody can sign in as this row.
      uid = `manual_${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`
      await setDoc(doc(db, 'users', uid), {
        ...payload,
        uid,
        role: isAdmin ? role : 'devotee',
        // A guide adding a member becomes that member's guide; an admin picks one below.
        ...(!isAdmin && user ? { guideId: user.uid, guideName: user.name || '', guidePhone: user.phone || '' } : {}),
        qrToken: `FOLK-${Date.now().toString(36)}-${rand()}`,
        createdAt: serverTimestamp(),
        photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${form.name}`,
      })
    }
    const wasRole = editing?.role || 'devotee'
    const isGuideRole = (isAdmin ? role : wasRole) === 'folks_head'
    if (!isGuideRole && (residencyId || '') !== (editing?.residencyId || '')) {
      await callApi('assignResidency', { userIds: [uid], residencyId: residencyId || null })
    }
    if (isAdmin && !isGuideRole && (guideId || '') !== (editing?.guideId || '') && guideId && guide) {
      await updateDoc(doc(db, 'users', uid), { guideId, guideName: guide.name || '', guidePhone: guide.phone || '', updatedAt: serverTimestamp() })
    }
    if (isAdmin && isGuideRole) {
      const was = Array.isArray(editing?.managedResidencyIds) ? editing.managedResidencyIds : []
      if (was.length !== managedResidencyIds.length || managedResidencyIds.some((x) => !was.includes(x))) {
        await callApi('setGuideResidencies', { userId: uid, residencyIds: managedResidencyIds })
      }
    }
  }

  const remove = (id) => guarded(() => deleteDoc(doc(db, 'users', id)), 'Could not delete this devotee. Please try again.')

  const generateQrToken = (devotee) => guarded(async () => {
    const qrToken = `FOLK-${devotee.id || 'D'}-${rand()}`
    await updateDoc(doc(db, 'users', devotee.id), { qrToken })
    return qrToken
  }, 'Could not generate a QR token. Please try again.')

  return { save, remove, generateQrToken, pageError, clearError: () => setPageError('') }
}
