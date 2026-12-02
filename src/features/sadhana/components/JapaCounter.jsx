import React, { useCallback, useEffect, useRef, useState } from 'react'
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

  return (
    <div role="dialog" aria-modal="true" aria-label="Japa counter" className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-paper">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <div>
          <p className="kicker">Japa counter</p>
          <p className="text-[14px] font-semibold text-ink">{rounds} of {target || '--'} malas{done ? ' · vow kept' : ''}</p>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close japa counter" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink-soft hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-3 sm:gap-6 sm:pb-4">
        <p className="text-center text-[12.5px] leading-relaxed text-ink-muted sm:text-[14px] whitespace-nowrap">
          Hare Krishna Hare Krishna Krishna Krishna Hare Hare<br />Hare Rama Hare Rama Rama Rama Hare Hare
        </p>

        <button
          type="button"
          onClick={tap}
          disabled={atMax}
          aria-label={`Count one mantra. ${beads} of ${BEADS_PER_ROUND} in this round.`}
          className="touch-manipulation select-none rounded-full outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-navy/25 disabled:opacity-60"
        >
          <ProgressRing value={beads} max={BEADS_PER_ROUND} size={compact ? 188 : 280} stroke={compact ? 12 : 16} barClass="text-saffron" label={`${beads} of ${BEADS_PER_ROUND} mantras this round`}>
            <span className={`font-display font-semibold leading-none text-ink ${compact ? 'text-[56px]' : 'text-[76px]'}`}>{beads}</span>
            <span className="mt-2 text-[12px] font-bold uppercase tracking-label text-ink-muted">of {BEADS_PER_ROUND} · tap to count</span>
          </ProgressRing>
        </button>

        <p className="text-[13px] font-semibold text-ink-muted" aria-live="polite">
          {atMax ? 'Daily maximum reached.' : `${BEADS_PER_ROUND - beads} to finish round ${rounds + 1}`}
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-6">
        <form onSubmit={applyManual} noValidate className="rounded-2xl border border-line bg-white p-3" aria-label="Enter malas manually">
          <label htmlFor="japa-manual" className="block text-[13px] font-semibold text-ink">Already chanted? Enter your malas</label>
          <p className="mt-0.5 text-[12px] text-ink-muted">1 mala = {BEADS_PER_ROUND} mantras (1 round). This is today&apos;s total.</p>
          <div className="mt-2 flex gap-2">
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
              className="h-11 min-w-0 flex-1 rounded-full border border-line bg-paper px-4 text-[16px] font-semibold text-ink outline-none focus:border-navy focus:ring-2 focus:ring-navy/20"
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
  )
}

export default JapaCounter
