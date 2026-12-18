'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, Loader2, TriangleAlert } from 'lucide-react'
import { PaymentConfirmError, forgetPending, reconcileTrip, verifyWithRetry } from '../../../lib/razorpay'

const Body = () => {
  const q = useSearchParams()
  const router = useRouter()
  const [state, setState] = useState({ tone: 'wait', text: 'Confirming your payment…' })
  const to = q.get('to') || '/'
  const reg = q.get('reg') || ''

  useEffect(() => {
    let live = true
    const set = (s) => { if (live) setState(s) }
    const go = () => setTimeout(() => router.replace(to), 1800)
    ;(async () => {
      const o = q.get('o'); const p = q.get('p'); const s = q.get('s')
      if (o && p && s) {
        try {
          await verifyWithRetry({ razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s }, reg)
          forgetPending()
          set({ tone: 'ok', text: 'Payment received. Hare Krishna! Taking you back…' })
        } catch (e) {
          set({ tone: e instanceof PaymentConfirmError ? 'warn' : 'bad', text: e.message })
        }
        return go()
      }
      // No success result (cancelled, failed, or the return lost its details): ask the server what really happened.
      if (reg) {
        try {
          const r = await reconcileTrip(reg)
          if (r?.settled) { forgetPending(); set({ tone: 'ok', text: 'Payment received. Hare Krishna! Taking you back…' }); return go() }
        } catch { /* fall through */ }
      }
      set({ tone: 'warn', text: q.get('err') ? `The payment was not completed: ${q.get('err')}. You were not charged. Please try again.` : 'The payment was not completed. You can try again from the yatra page.' })
      go()
    })()
    return () => { live = false }
  }, [q, reg, to, router])

  const Icon = state.tone === 'ok' ? CheckCircle2 : state.tone === 'wait' ? Loader2 : TriangleAlert
  const color = state.tone === 'ok' ? 'bg-emerald-50 text-emerald-700' : state.tone === 'wait' ? 'bg-saffron-50 text-saffron-dark' : 'bg-amber-50 text-amber-800'
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper p-5">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${color}`}><Icon size={26} className={state.tone === 'wait' ? 'animate-spin' : ''} /></span>
        <p className="mt-4 text-[16px] font-semibold text-ink">{state.text}</p>
        <button type="button" onClick={() => router.replace(to)} className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-saffron px-6 text-[14px] font-semibold text-ink">Back to the yatra</button>
      </div>
    </main>
  )
}

export default function PayReturn() {
  return <Suspense fallback={null}><Body /></Suspense>
}
