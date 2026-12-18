import { useCallback, useMemo } from 'react'
import { useFirestore } from '../../../hooks/useFirestore'
import { indexPayments, resolvePayment } from '../lib/payments'

const NO_QUERY = []

/** Live collections plus the read-only payment resolver derived from them. */
export const useTripsData = () => {
  const { data: trips, loading: tripsLoading } = useFirestore('trips', NO_QUERY)
  const { data: registrations, loading: regsLoading } = useFirestore('trip_registrations', NO_QUERY)
  const { data: payments, loading: paymentsLoading } = useFirestore('payments', NO_QUERY)
  const { data: users } = useFirestore('users', NO_QUERY)

  // Nothing here ever writes a "paid" flag; truth is resolved each render from payments/{orderId}.
  const paymentsById = useMemo(() => indexPayments(payments), [payments])
  const resolve = useCallback(
    (reg) => resolvePayment(reg, paymentsById, paymentsLoading),
    [paymentsById, paymentsLoading],
  )

  // Who guides each member now (the member's own record is the truth, so a re-assignment shows up here at once).
  const guideByUser = useMemo(() => {
    const map = new Map()
    ;(users || []).forEach((u) => { if (u.guideId || u.guideName) map.set(u.id, { id: u.guideId || '', name: u.guideName || '' }) })
    return map
  }, [users])

  return { trips, registrations, tripsLoading, regsLoading, resolve, guideByUser }
}
