import React, { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, Card } from '../../../components/ui'
import { audienceOf } from '../../../content/audiences'
import { cn } from '../../../lib/utils'
import { gsap, useGSAP, prefersReducedMotion } from '../../../lib/motion'
import { WEEKDAYS, monthLabel } from '../lib/monthGrid'
import { toneOf } from '../lib/audienceTone'

const Day = ({ dayKey, events, selected, today, onSelect }) => {
  // One dot per audience present that day, up to three.
  const dots = [...new Set(events.map((e) => audienceOf(e).id))].slice(0, 3)
  const count = events.length
  return (
    <button
      type="button"
      data-day
      onClick={() => onSelect(dayKey)}
      aria-pressed={selected}
      aria-label={`${dayKey}${count ? `, ${count} program${count > 1 ? 's' : ''}` : ''}`}
      className={cn(
        'flex aspect-square min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron',
        selected ? 'bg-navy font-bold text-white shadow-soft' : today ? 'bg-saffron-50 font-bold text-saffron-dark ring-1 ring-saffron/40' : 'text-ink hover:bg-paper',
      )}
    >
      {Number(dayKey.slice(8))}
      <span className="flex h-1.5 gap-0.5" aria-hidden="true">
        {dots.map((id) => <span key={id} className={cn('h-1.5 w-1.5 rounded-full', selected ? 'bg-marigold' : toneOf(id).dot)} />)}
      </span>
    </button>
  )
}

const MonthGrid = ({ cursor, cells, byDay, selected, todayKey, onSelect, onMove, onToday }) => {
  const ref = useRef(null)
  const mounted = useRef(false)
  // Swipe left or right on a phone to change month. Mostly-horizontal drags only,
  // so scrolling the page up and down never flips the month by accident.
  const touch = useRef(null)
  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY } }
  const onTouchEnd = (e) => {
    const start = touch.current
    touch.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) onMove(dx < 0 ? 1 : -1)
  }
  // Month change: a short dip-and-settle of the whole grid. The page reveal
  // already animates the first paint, and the grid never goes fully blank.
  useGSAP(() => {
    if (!mounted.current) { mounted.current = true; return }
    if (prefersReducedMotion()) return
    gsap.fromTo(ref.current, { autoAlpha: 0.45, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity,visibility' })
  }, { scope: ref, dependencies: [cursor.y, cursor.m] })

  return (
    <Card data-reveal className="touch-pan-y lg:col-span-2" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="font-display text-[20px] font-semibold text-ink sm:text-[22px]">{monthLabel(cursor)}</h2>
        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="icon" onClick={() => onMove(-1)} aria-label="Previous month" className="h-11 w-11"><ChevronLeft size={18} /></Button>
          <Button variant="secondary" onClick={onToday} className="min-h-[44px] px-3.5 text-[14px] sm:px-4">Today</Button>
          <Button variant="secondary" size="icon" onClick={() => onMove(1)} aria-label="Next month" className="h-11 w-11"><ChevronRight size={18} /></Button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-7 text-center text-[12px] font-bold uppercase tracking-label text-ink-muted">
        {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
      </div>
      <div ref={ref} className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {cells.map((k, i) => k
          ? <Day key={k} dayKey={k} events={byDay.get(k) || []} selected={k === selected} today={k === todayKey} onSelect={onSelect} />
          : <div key={`pad-${i}`} />)}
      </div>
      <p className="mt-4 text-center text-[12px] text-ink-muted lg:hidden">Swipe left or right to change month</p>
    </Card>
  )
}

export default MonthGrid
