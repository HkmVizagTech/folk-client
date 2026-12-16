import { useState } from 'react'
import { doc, updateDoc, serverTimestamp } from '../../../lib/pgstore'
import { auth, db } from '../../../lib/firebase'
import { toNumber } from '../lib/format'

/*
 * Cash collection is a staff attestation of money in hand, so it is never
 * optimistic. firestore.rules allow a staff update to touch ONLY status,
 * staffNotes, updatedAt, cashCollected, cashAmount, cashCollectedAt and
 * cashCollectedBy; both writes below stay inside that list.
 */
export const useCashRecording = (user) => {
  const [recordTarget, setRecordTarget] = useState(null)
  const [undoTarget, setUndoTarget] = useState(null)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const askRecord = (reg) => {
    setRecordTarget(reg)
    // Default to what is still owed, so a final payment is one tap.
    setDraft(String(Math.max(0, toNumber(reg.amountDue) - (reg.cashCollected === true ? (toNumber(reg.cashAmount) || toNumber(reg.amountDue)) : 0)) || ''))
    setError('')
  }

  const askUndo = (reg) => {
    setUndoTarget(reg)
    setError('')
  }

  const confirmRecord = async () => {
    if (!recordTarget) return
    const amount = toNumber(draft)
    if (!(amount > 0)) {
      setError('Enter the amount actually received')
      return
    }
    setSaving(true)
    setError('')
    try {
      // Cash can come in more than once (reservation now, balance later): add to the running total and keep a log.
      const log = Array.isArray(recordTarget.cashLog) ? recordTarget.cashLog : []
      const before = recordTarget.cashCollected === true ? (toNumber(recordTarget.cashAmount) || toNumber(recordTarget.amountDue)) : 0
      const by = user?.uid || user?.name || auth.currentUser?.uid || 'staff'
      await updateDoc(doc(db, 'trip_registrations', recordTarget.id), {
        cashCollected: true,
        cashAmount: before + amount,
        cashLog: [...log, { amount, at: Date.now(), by }],
        cashCollectedAt: serverTimestamp(),
        cashCollectedBy: user?.uid || user?.name || auth.currentUser?.uid || 'staff',
        updatedAt: serverTimestamp(),
      })
      setRecordTarget(null)
      setDraft('')
    } catch (err) {
      console.error('Error recording cash:', err)
      setError(err?.message || 'Failed to record this cash payment')
    } finally {
      setSaving(false)
    }
  }

  const confirmUndo = async () => {
    if (!undoTarget) return
    setSaving(true)
    setError('')
    try {
      // Undo only the latest entry; earlier cash stays recorded.
      const log = Array.isArray(undoTarget.cashLog) ? undoTarget.cashLog : []
      const total = undoTarget.cashCollected === true ? (toNumber(undoTarget.cashAmount) || toNumber(undoTarget.amountDue)) : 0
      const last = log.length ? toNumber(log[log.length - 1].amount) : total
      const left = Math.max(0, total - last)
      await updateDoc(doc(db, 'trip_registrations', undoTarget.id), {
        cashCollected: left > 0,
        cashAmount: left,
        cashLog: log.slice(0, -1),
        updatedAt: serverTimestamp(),
      })
      setUndoTarget(null)
    } catch (err) {
      console.error('Error undoing cash record:', err)
      setError(err?.message || 'Failed to undo this cash record')
    } finally {
      setSaving(false)
    }
  }

  return {
    recordTarget, undoTarget, draft, setDraft, saving, error,
    askRecord, askUndo, confirmRecord, confirmUndo,
    cancelRecord: () => { if (!saving) setRecordTarget(null) },
    cancelUndo: () => { if (!saving) setUndoTarget(null) },
  }
}
