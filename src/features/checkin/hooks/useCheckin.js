import { useCallback, useEffect, useRef, useState } from 'react'
import { callApi } from '../../../lib/api'
import { forgetToken, getDeviceId, getToken, saveToken } from '../lib/storage'
import { tenDigits } from '../lib/phone'
import { getPosition } from '../lib/geo'

/**
 * The scan page as a small state machine.
 *   loading -> unavailable        (no class / cancelled / closed / not found ...: just a message)
 *           -> known              (this phone is remembered: one tap)
 *           -> phone [-> otp]     (the centre may ask for a WhatsApp code to prove the number)
 *                -> confirm       (number is a known member: "Is this you, Ravi K.?")
 *                    -> profile   (number is new: the short form)
 *           -> done               (marked present, or already marked)
 *           -> failed             (network / server error, with retry)
 * Everything that decides "is class on, who is this" lives on the server; this only walks the steps.
 */
export const useCheckin = (slug) => {
  const [phase, setPhase] = useState('loading')
  const [ctx, setCtx] = useState(null)        // last server state: { state, residency, session, nextClass, guides, ... }
  const [phone, setPhone] = useState('')      // ten digits
  const [masked, setMasked] = useState('')
  const [result, setResult] = useState(null)  // { status, firstName, isVisitor, session }
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [otp, setOtp] = useState({ proof: '', devCode: '' })
  const deviceId = useRef('')
  const position = useRef(undefined)

  const load = useCallback(async () => {
    setPhase('loading'); setError('')
    try {
      deviceId.current = getDeviceId()
      const r = await callApi('getCheckinContext', { slug, deviceToken: getToken() || undefined, deviceId: deviceId.current })
      setCtx(r)
      if (r.state !== 'OPEN') setPhase('unavailable')
      else if (r.knownPerson && r.alreadyMarked) { setResult({ status: 'already-marked', firstName: r.knownPerson.firstName, session: r.eventOnly ? undefined : r.session, classStatus: 'already-marked', events: r.events || [], residency: r.residency }); setPhase('done') }
      else setPhase(r.knownPerson ? 'known' : 'phone')
    } catch (e) { setError(e.message || 'Something went wrong'); setPhase('failed') }
  }, [slug])

  useEffect(() => { load() }, [load])

  // Run one server call with the busy flag and error handling shared.
  const run = async (fn) => {
    setBusy(true); setError('')
    try { await fn() } catch (e) { setError(e.message || 'Something went wrong. Please try again.') } finally { setBusy(false) }
  }

  // Only asked when the centre uses the location check; remembered for the rest of this visit.
  const where = async () => {
    if (!ctx || !ctx.geoMode || ctx.geoMode === 'off') return undefined
    if (position.current === undefined) position.current = await getPosition()
    return position.current || undefined
  }

  const finish = (r) => {
    if (r.status === 'needs-otp') { setError(''); setPhase('otp'); return }
    if (r.status === 'needs-location') { position.current = undefined; throw new Error('Please allow location access so we can confirm you are at the centre, then try again.') }
    if (r.status === 'too-far') throw new Error('You seem to be away from the centre. Check-in only works at the residency. Please ask a volunteer if you are here.')
    if (r.status === 'unavailable') { setCtx((c) => ({ ...c, ...r })); setPhase('unavailable'); return }
    if (r.status === 'needs-profile') { setCtx((c) => ({ ...c, guides: r.guides || c.guides })); setPhase('profile'); return }
    saveToken(r.deviceToken)
    setResult(r); setPhase('done')
  }

  /** One tap on a remembered phone. */
  const markKnown = () => run(async () => {
    finish(await callApi('submitCheckin', { slug, deviceToken: getToken(), deviceId: deviceId.current, geo: await where() }))
  })
  const notMe = () => { forgetToken(); setPhase('phone') }

  /** Phone typed: is it a known member? */
  const submitPhone = (value) => run(async () => {
    const p = tenDigits(value)
    if (!p) throw new Error('Please enter a valid 10-digit mobile number')
    setPhone(p)
    // With the code check on, the number is proven first; the server then answers lookups and check-ins for it.
    if (ctx?.requireOtp && !otp.proof) { await sendCode(p); return }
    await lookup(p, otp.proof)
  })

  const lookup = async (p, proof) => {
    const r = await callApi('lookupAttendee', { slug, phone: p, deviceId: deviceId.current, otpProof: proof || undefined })
    if (r.found) { setMasked(r.maskedName); setPhase('confirm') } else setPhase('profile')
  }

  const sendCode = async (p) => {
    const r = await callApi('sendCheckinOtp', { slug, phone: p })
    setOtp((o) => ({ ...o, devCode: r.devCode || '' }))
    setPhase('otp')
  }
  const resendCode = () => run(() => sendCode(phone))

  /** The 6-digit code from WhatsApp. */
  const submitOtp = (code) => run(async () => {
    const r = await callApi('verifyCheckinOtp', { slug, phone, otp: String(code || '').trim() })
    setOtp((o) => ({ ...o, proof: r.otpProof }))
    await lookup(phone, r.otpProof)
  })

  /** "Yes, that's me". */
  const confirm = () => run(async () => {
    finish(await callApi('submitCheckin', { slug, phone, deviceId: deviceId.current, otpProof: otp.proof || undefined, geo: await where() }))
  })

  /** First-time form. */
  const submitProfile = (profile) => run(async () => {
    finish(await callApi('submitCheckin', { slug, phone, profile, deviceId: deviceId.current, otpProof: otp.proof || undefined, geo: await where() }))
  })

  const changeNumber = () => { setError(''); setOtp({ proof: '', devCode: '' }); setPhase('phone') }

  return { phase, ctx, phone, masked, result, error, busy, otp, reload: load, markKnown, notMe, submitPhone, submitOtp, resendCode, confirm, submitProfile, changeNumber }
}
