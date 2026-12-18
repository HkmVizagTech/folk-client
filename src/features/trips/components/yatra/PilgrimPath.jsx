import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { cn } from '../../../../lib/utils'
import { formatDateRange } from '../../lib/format'
import { normaliseLocations } from '../../lib/locations'
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../../../../lib/motion'

const PATH = 'M 120 205 C 310 30, 430 270, 625 125 S 940 15, 1080 140'
const VB = { w: 1200, h: 280 }

/** One route per yatra, built from what the admin entered: "Departs from" and the places, in order. */
export const routesFrom = (trips) => trips
  .map((t) => ({
    id: t.id,
    title: t.title || 'Yatra',
    dates: formatDateRange(t.startDate, t.endDate),
    origin: (t.departFrom || '').trim() || 'Visakhapatnam',
    names: normaliseLocations(t.locations).map((l) => l.name).filter(Boolean),
  }))
  .filter((r) => r.names.length > 0)

/**
 * The pilgrim's path: the selected yatra's route draws itself as you scroll,
 * with a pin for where it departs and one for each stop the admin added. With
 * several yatras a chip row switches the route. On phones it becomes a vertical list.
 */
const PilgrimPath = ({ routes, kicker = 'The route' }) => {
  const root = useRef(null)
  const pathEl = useRef(null)
  const [pts, setPts] = useState([])
  const [pick, setPick] = useState(null)
  const route = routes.find((r) => r.id === pick) || routes[0]
  const stops = route ? [route.origin, ...route.names] : []
  const key = stops.join('|')
  const dense = stops.length > 8 // too many pins for one curve: lay the stops out as a grid on wide screens

  // Place the pins evenly along the curve.
  useEffect(() => {
    const p = pathEl.current
    if (!p) return
    const len = p.getTotalLength()
    setPts(stops.map((_, i) => {
      const at = stops.length === 1 ? 0 : (i / (stops.length - 1)) * len * 0.97 + len * 0.015
      const pt = p.getPointAtLength(at)
      return { x: Math.min(90, Math.max(10, (pt.x / VB.w) * 100)), y: (pt.y / VB.h) * 100 }
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useGSAP(() => {
    const p = pathEl.current
    if (!p || prefersReducedMotion()) return
    const len = p.getTotalLength()
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    const trigger = { trigger: root.current, start: 'top 78%', end: 'bottom 45%', scrub: 0.6 }
    gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: trigger })
    gsap.from('[data-pin]', {
      scale: 0, autoAlpha: 0, transformOrigin: '50% 100%', ease: 'back.out(2)', stagger: 0.25, duration: 0.5,
      scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
    })
    ScrollTrigger.refresh()
  }, { scope: root, dependencies: [pts.length, key] })

  if (!route) return null
  return (
    <section ref={root} data-reveal className="mt-16" aria-labelledby="path-title">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">{kicker}</p>
      <h2 id="path-title" className="user-text mt-1.5 max-w-2xl text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-tight tracking-tight text-ink">
        {route.title}
      </h2>
      <p className="user-text mt-2 text-[15px] text-ink-muted">{route.dates} · {route.names.length} {route.names.length === 1 ? 'stop' : 'stops'} from {route.origin}</p>

      {routes.length > 1 && (
        <div className="scrollbar-hide mt-5 flex gap-2 overflow-x-auto py-1" role="tablist" aria-label="Choose a yatra route">
          {routes.map((r) => (
            <button
              key={r.id} type="button" role="tab" aria-selected={r.id === route.id} onClick={() => setPick(r.id)}
              className={cn('user-text min-h-[40px] shrink-0 rounded-full px-4 text-[14px] font-semibold transition-colors', r.id === route.id ? 'bg-navy text-white' : 'bg-sand text-ink-muted hover:text-ink')}
            >
              {r.title}
            </button>
          ))}
        </div>
      )}

      {/* Desktop and tablet: the route drawn out, pins on top. */}
      <div className={cn('relative mt-8 hidden rounded-[2rem] border border-line bg-white', !dense && 'sm:block')}>
        <div className="relative mx-auto" style={{ aspectRatio: `${VB.w} / ${VB.h}`, maxWidth: 1200 }}>
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
            <path d={PATH} style={{ stroke: 'rgb(var(--c-saffron))' }} strokeOpacity="0.25" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            <path ref={pathEl} d={PATH} style={{ stroke: 'rgb(var(--c-navy-700))' }} strokeWidth="3.5" strokeLinecap="round" />
          </svg>
          {pts.map((pt, i) => (
            <div
              key={`${route.id}-${i}`}
              data-pin
              className="absolute -translate-x-1/2 -translate-y-full"
              style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            >
              <div className="flex flex-col items-center">
                <span className={`user-text mb-2 max-w-[180px] truncate rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-semibold shadow-card ${i === 0 ? 'text-ink-soft' : 'text-ink'}`}>
                  {stops[i]}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg ${i === 0 ? 'bg-ink-soft' : 'bg-navy'}`}>
                  <MapPin size={17} aria-hidden="true" />
                </span>
                <span className="h-2 w-px bg-ink/30" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Phones (and any wide screen with many stops): the route as a list; on phones one column joined by a line. */}
      <ol className={cn('mt-6 sm:mt-8', dense ? 'sm:grid sm:grid-cols-2 sm:gap-3 lg:grid-cols-3' : 'sm:hidden')}>
        {stops.map((s, i) => {
          const last = i === stops.length - 1
          return (
            <li key={`${route.id}-${i}`} className={cn('relative flex items-start gap-3.5 pb-6 sm:pb-0', dense && 'sm:items-center sm:rounded-2xl sm:border sm:border-line sm:bg-white sm:p-4')}>
              {!last && <span className={cn('absolute left-[15px] top-9 bottom-1 border-l-2 border-dashed border-saffron/50', dense && 'sm:hidden')} aria-hidden="true" />}
              <span className={cn('relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white', i === 0 ? 'bg-ink-soft' : 'bg-navy')}><MapPin size={15} aria-hidden="true" /></span>
              <div className="min-w-0 pt-0.5 sm:pt-0">
                <p className="user-text text-[16px] font-semibold leading-snug text-ink">{s}</p>
                <p className="text-[13px] text-ink-muted">{i === 0 ? 'Departure' : `Stop ${i}`}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default PilgrimPath
