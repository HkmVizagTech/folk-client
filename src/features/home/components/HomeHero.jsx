import React, { useEffect, useRef, useState } from 'react'
import { BookOpenText, Check, Flame, QrCode } from 'lucide-react'
import { Badge, Button, Skeleton } from '../../../components/ui'
import ProgressRing from '../../../components/ui/ProgressRing'
import { Lotus } from '../../../components/site/Ornament'
import { useCountUp } from '../../../hooks/useCountUp'
import { gsap, useGSAP, prefersReducedMotion, EASE } from '../../../lib/motion'

const GHOST_LIGHT = 'border border-ink/15 bg-white text-ink shadow-none hover:bg-ink hover:text-white'

/** Ring diameter: compact on phones so the greeting and actions share the first screen. */
const useRingSize = () => {
  const [size, setSize] = useState(96)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)')
    const update = () => setSize(mq.matches ? 160 : 96)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return size
}

const JapaRing = ({ rounds, target, done, loading, size }) => {
  const shown = useCountUp(rounds)
  const big = size >= 160
  if (loading) return <Skeleton className="rounded-full" style={{ width: size, height: size }} />
  return (
    <ProgressRing
      value={rounds}
      max={target}
      size={size}
      stroke={big ? 12 : 9}
      trackClass="text-ink/10"
      barClass={done ? 'text-navy' : 'text-saffron'}
      label={`${rounds} of ${target} rounds today`}
    >
      <span className={`font-display font-bold leading-none ${big ? 'text-[40px]' : 'text-[28px]'}`}>{shown}</span>
      <span className={`mt-1 font-bold uppercase tracking-label text-ink-muted ${big ? 'text-[11px]' : 'text-[9px]'}`}>of {target}</span>
    </ProgressRing>
  )
}

/** Greeting, today's japa ring (tap it to log), the main actions and the verse of the day. */
const HomeHero = ({ greeting, name, stageName, verse, rounds, target, done, streak, loading, hasLog, onLog, onQR }) => {
  const ref = useRef(null)
  const ringSize = useRingSize()
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.timeline({ defaults: { ease: EASE } })
      .from('[data-hero-in]', { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.09, delay: 0.1 })
      .from('[data-hero-ring]', { autoAlpha: 0, scale: 0.85, duration: 0.7 }, 0.2)
  }, { scope: ref })

  return (
    <section ref={ref} className="panel-soft relative overflow-hidden rounded-3xl border border-line text-ink shadow-card">
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 p-4 sm:p-8 lg:gap-x-12 lg:p-10">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <p data-hero-in className="text-[12px] font-semibold uppercase tracking-[0.14em] text-saffron-dark sm:text-[13px]">{greeting}</p>
          <h1 data-hero-in className="mt-1 font-display text-[24px] font-semibold leading-[1.15] sm:mt-2 sm:text-[36px] lg:text-[44px]">
            Hare Krishna, <span className="user-text">{name}</span>
          </h1>
          <div data-hero-in className="mt-3 flex flex-wrap items-center gap-2">
            <Badge dot className="h-8 border border-saffron/25 bg-saffron-50 px-3 text-saffron-dark">{stageName} member</Badge>
            {!done && streak > 0 && (
              <Badge className="h-8 bg-coral-50 px-3 text-coral-dark"><Flame size={14} aria-hidden="true" /> {streak} day streak</Badge>
            )}
            {done && <Badge className="h-8 bg-leaf-50 px-3 text-leaf-dark"><Check size={14} aria-hidden="true" /> Target reached</Badge>}
          </div>
        </div>

        <button
          type="button"
          onClick={onLog}
          data-hero-ring
          aria-label={hasLog ? 'Update today’s rounds' : 'Log today’s rounds'}
          className="col-start-2 row-start-1 justify-self-end rounded-full transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy lg:row-span-3 lg:self-center lg:hover:scale-[1.03]"
        >
          <JapaRing rounds={rounds} target={target} done={done} loading={loading} size={ringSize} />
        </button>

        <div data-hero-in className="col-span-2 flex gap-3 lg:col-span-1 lg:col-start-1">
          <Button size="lg" onClick={onLog} className="min-w-0 flex-1 shadow-premium-xl sm:flex-none">{hasLog ? 'Update today’s rounds' : 'Log today’s rounds'}</Button>
          <Button size="lg" variant="secondary" onClick={onQR} aria-label="My check-in QR" className={`${GHOST_LIGHT} shrink-0 px-4 sm:px-7`}>
            <QrCode size={20} aria-hidden="true" /> <span className="hidden sm:inline">My check-in QR</span>
          </Button>
        </div>

        <figure data-hero-in className="col-span-2 max-w-xl border-l-2 border-saffron/50 pl-4 lg:col-span-1 lg:col-start-1">
          <blockquote className="user-text line-clamp-2 font-display text-[15px] italic leading-relaxed text-ink-soft sm:line-clamp-none sm:text-[18px]">“{verse.text}”</blockquote>
          <figcaption className="mt-1.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-label text-saffron-dark sm:mt-2 sm:text-[12px]">
            <BookOpenText size={14} aria-hidden="true" /> {verse.ref}
          </figcaption>
        </figure>
      </div>
      <Lotus className="absolute bottom-4 right-6 hidden text-saffron/30 sm:block" />
    </section>
  )
}

export default HomeHero
