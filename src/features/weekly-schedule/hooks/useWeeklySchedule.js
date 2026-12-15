import { useMemo, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from '../../../lib/pgstore'
import { db } from '../../../lib/firebase'
import { useFirestore } from '../../../hooks/useFirestore'
import { toDoc, validate } from '../lib/schedule'

/** The weekly timetable, plus the admin-only save and delete. Everyone can read it. */
export const useWeeklySchedule = () => {
  const { data, loading, error } = useFirestore('weekly_programs')
  const programs = useMemo(() => // kind 'class' rows belong to one FOLK residency's attendance QR (features/residencies); they are not the public timetable.
    data.filter((p) => p && p.kind !== 'class' && Number.isInteger(p.day) && p.time), [data])
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const save = async (form, id) => {
    const problem = validate(form)
    if (problem) { setActionError(problem); return false }
    setSaving(true)
    setActionError('')
    try {
      if (id) await updateDoc(doc(db, 'weekly_programs', id), { ...toDoc(form), updatedAt: serverTimestamp() })
      else await addDoc(collection(db, 'weekly_programs'), { ...toDoc(form), createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      return true
    } catch (e) {
      setActionError(e.message || 'Could not save. Try again.')
      return false
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    setActionError('')
    try { await deleteDoc(doc(db, 'weekly_programs', id)); return true } catch (e) {
      setActionError(e.message || 'Could not delete. Try again.')
      return false
    }
  }

  return { programs, loading, error, saving, actionError, clearError: () => setActionError(''), save, remove }
}
