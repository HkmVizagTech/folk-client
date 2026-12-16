import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Minus, ShieldCheck, X } from 'lucide-react'
import { Button } from '../../../components/ui'
import ProgressRing from '../../../components/ui/ProgressRing'
import { MAX_ROUNDS } from '../lib/constants'

export const BEADS_PER_ROUND = 108

const keyFor = (uid, day) => `folk:japa:${uid || 'guest'}:${day}`
const readBeads = (key) => {
  try {
    const n = Number(JSON.parse(localStorage.getItem(key) || '{}').beads)
    return Number.isInteger(n) && n >= 0 && n < BEADS_PER_ROUND ? n : 0
  } catch { return 0 }
}
const writeBeads = (key, beads) => {
  try { localStorage.setItem(key, JSON.stringify({ beads })) } catch { /* private mode: count still works this session */ }
}
const buzz = (ms) => { try { navigator.vibrate?.(ms) } catch { /* not supported */ } }

/**
 * Full-screen japa counter. One tap is one mantra; 108 make a round, which is
 * added to the rounds the member is about to record. The part-round bead
 * count is kept on this device so a refresh or a phone call does not lose it.
 */
const JapaCounter = ({ open, onClose, uid, today, rounds, target, onRounds, onSave, saving }) => {
  const key = keyFor(uid, today)
  const [beads, setBeads] = useState(0)
  const closeRef = useRef(null)
  const [compact, setCompact] = useState(false) // short phones: smaller ring so the buttons stay in view
  useEffect(() => { if (open) setCompact(window.innerHeight < 720) }, [open])
  const [manual, setManual] = useState('')
  const [manualErr, setManualErr] = useState('')

  useEffect(() => { if (open) { setBeads(readBeads(key)); setManual(String(rounds)); setManualErr('') } }, [open, key]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setManual(String(rounds)) }, [rounds])

  const applyManual = (e) => {
    e.preventDefault()
    const n = Number(manual)
    if (manual.trim() === '' || !Number.isInteger(n) || n < 0) { setManualErr('Enter a whole number of malas, like 4.'); return }
    if (n > MAX_ROUNDS) { setManualErr(`The most you can log in a day is ${MAX_ROUNDS} malas.`); return }
    setManualErr('')
    onRounds(n)
  }

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = prev }
  }, [open])

  const atMax = rounds >= MAX_ROUNDS
  const tap = useCallback(() => {
    if (atMax) return
    if (beads + 1 >= BEADS_PER_ROUND) {
      setBeads(0)
      writeBeads(key, 0)
      onRounds(Math.min(MAX_ROUNDS, rounds + 1))
      buzz([40, 60, 40])
    } else {
      setBeads(beads + 1)
      writeBeads(key, beads + 1)
      buzz(8)
    }
  }, [atMax, beads, key, onRounds, rounds])

  const undo = () => {
    if (beads > 0) { setBeads(beads - 1); writeBeads(key, beads - 1) }
    else if (rounds > 0) { onRounds(rounds - 1); setBeads(BEADS_PER_ROUND - 1); writeBeads(key, BEADS_PER_ROUND - 1) }
  }

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); tap() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, tap])

  if (!open) return null
  const done = target > 0 && rounds >= target
  const left = target > 0 ? Math.max(0, target - rounds) : null
  const pct = target > 0 ? Math.min(100, Math.round((rounds / target) * 100)) : 0
  const size = compact ? 236 : 292

  // Portal to <body>: a fixed overlay inside the app shell can end up under its sidebar and header.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Japa counter" className="fixed inset-0 z-[300] overflow-y-auto bg-saffron-50">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-4 pb-6 pt-4 sm:px-0">
        <div className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="kicker">Japa counter</p>
            <p className="text-[15px] font-semibold text-ink">{rounds} of {target || '--'} malas{done ? ' · vow kept' : ''}</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close japa counter" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink-soft shadow-premium-sm hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {target > 0 && (
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Today's malas">
            <div className="h-full rounded-full bg-saffron transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        )}

        <div className="flex flex-1 flex-col items-center justify-center gap-5 py-5">
          <p className="max-w-full whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-center text-[clamp(10.5px,3.1vw,13.5px)] font-medium leading-relaxed text-ink-soft">
            Hare Krishna Hare Krishna Krishna Krishna Hare Hare<br />Hare Rama Hare Rama Rama Rama Hare Hare
          </p>

          <button
            type="button"
            onClick={tap}
            disabled={atMax}
            aria-label={`Count one mantra. ${beads} of ${BEADS_PER_ROUND} in this round.`}
            className="touch-manipulation select-none rounded-full bg-saffron-100 p-3 outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-navy/25 disabled:opacity-60"
          >
            <ProgressRing value={beads} max={BEADS_PER_ROUND} size={size} stroke={compact ? 14 : 18} trackClass="text-white" barClass="text-saffron-dark" label={`${beads} of ${BEADS_PER_ROUND} mantras this round`}>
              <span className="flex h-[78%] w-[78%] flex-col items-center justify-center rounded-full bg-white shadow-premium-sm">
                <span className={`font-display font-semibold leading-none tabular-nums text-ink ${compact ? 'text-[64px]' : 'text-[84px]'}`}>{beads}</span>
                <span className="mt-2 text-[11px] font-bold uppercase tracking-label text-ink-muted">of {BEADS_PER_ROUND} · tap</span>
              </span>
            </ProgressRing>
          </button>

          <p className="rounded-full bg-white px-4 py-2 text-[13.5px] font-semibold text-ink-soft" aria-live="polite">
            {atMax ? 'Daily maximum reached.' : `${BEADS_PER_ROUND - beads} to finish round ${rounds + 1}`}
          </p>

          <dl className="grid w-full grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-white px-2 py-3"><dd className="text-[22px] font-semibold leading-none tabular-nums text-ink">{rounds}</dd><dt className="mt-1.5 text-[11px] font-semibold uppercase tracking-label text-ink-muted">Done</dt></div>
            <div className="rounded-2xl bg-sage px-2 py-3"><dd className="text-[22px] font-semibold leading-none tabular-nums text-ink">{target || '--'}</dd><dt className="mt-1.5 text-[11px] font-semibold uppercase tracking-label text-ink-muted">Vow</dt></div>
            <div className="rounded-2xl bg-blush px-2 py-3"><dd className="text-[22px] font-semibold leading-none tabular-nums text-ink">{left ?? '--'}</dd><dt className="mt-1.5 text-[11px] font-semibold uppercase tracking-label text-ink-muted">To go</dt></div>
          </dl>
        </div>

        <div className="flex flex-col gap-3">
          <form onSubmit={applyManual} noValidate className="rounded-3xl bg-white p-4" aria-label="Enter malas manually">
            <label htmlFor="japa-manual" className="block text-[14px] font-semibold text-ink">Already chanted? Enter your malas</label>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">1 mala = {BEADS_PER_ROUND} mantras (1 round). This is today&apos;s total.</p>
            <div className="mt-3 flex gap-2">
              <input
                id="japa-manual"
                type="number"
                inputMode="numeric"
                min="0"
                max={MAX_ROUNDS}
                step="1"
                value={manual}
                onChange={(e) => { setManual(e.target.value); setManualErr('') }}
                aria-invalid={manualErr ? 'true' : undefined}
                aria-describedby={manualErr ? 'japa-manual-err' : undefined}
                className="h-12 min-w-0 flex-1 rounded-full bg-saffron-50 px-5 text-[16px] font-semibold text-ink outline-none focus:ring-2 focus:ring-navy/30"
              />
              <Button type="submit" variant="secondary" className="shrink-0">Set malas</Button>
            </div>
            {manualErr && <p id="japa-manual-err" role="alert" className="mt-2 text-[12.5px] font-semibold text-red-700">{manualErr}</p>}
          </form>
          <Button size="lg" onClick={onSave} loading={saving} className="w-full">
            <ShieldCheck size={20} aria-hidden="true" /> Save {rounds} {rounds === 1 ? 'mala' : 'malas'} to my record
          </Button>
          <Button variant="ghost" onClick={undo} disabled={beads === 0 && rounds === 0} className="w-full">
            <Minus size={16} aria-hidden="true" /> Undo last mantra
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default JapaCounter
