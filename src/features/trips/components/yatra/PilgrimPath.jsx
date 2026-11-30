import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../../../../lib/motion'

const PATH = 'M 120 205 C 310 30, 430 270, 625 125 S 940 15, 1080 140'
const VB = { w: 1200, h: 280 }

/**
 * The pilgrim's path: a route that draws itself as you scroll, with a pin for
 * Visakhapatnam and each holy place the yatras visit. On phones it becomes a
 * simple vertical route.
 */
const PilgrimPath = ({ names, origin = 'Visakhapatnam' }) => {
  const root = useRef(null)
  const pathEl = useRef(null)
  const [pts, setPts] = useState([])
  const stops = [origin, ...names.slice(0, 6)]
  const key = stops.join('|')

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
  }, { scope: root, dependencies: [pts.length] })

  if (!names.length) return null
  return (
    <section ref={root} data-reveal className="mt-16" aria-labelledby="path-title">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">The route</p>
      <h2 id="path-title" className="mt-1.5 max-w-2xl text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-tight tracking-tight text-ink">
        A pilgrim&apos;s path, one holy place at a time
      </h2>

      {/* Desktop and tablet: the route drawn out, pins on top. */}
      <div className="relative mt-8 hidden rounded-[2rem] border border-line bg-gradient-to-b from-white to-sand/60 sm:block">
        <div className="relative mx-auto" style={{ aspectRatio: `${VB.w} / ${VB.h}`, maxWidth: 1200 }}>
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
            <path d={PATH} style={{ stroke: 'rgb(var(--c-saffron))' }} strokeOpacity="0.25" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            <path ref={pathEl} d={PATH} style={{ stroke: 'rgb(var(--c-navy-700))' }} strokeWidth="3.5" strokeLinecap="round" />
          </svg>
          {pts.map((pt, i) => (
            <div
              key={stops[i]}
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

      {/* Phones: the same route as a vertical list. */}
      <ol className="relative mt-6 space-y-5 border-l-2 border-dashed border-saffron/40 pl-6 sm:hidden">
        {stops.map((s, i) => (
          <li key={s} className="relative">
            <span className={`absolute -left-[2.15rem] top-0 flex h-7 w-7 items-center justify-center rounded-full text-white ${i === 0 ? 'bg-ink-soft' : 'bg-navy'}`}><MapPin size={14} aria-hidden="true" /></span>
            <p className="user-text text-[17px] font-semibold text-ink">{s}</p>
            <p className="text-[13px] text-ink-muted">{i === 0 ? 'Where every yatra begins' : `Stop ${i}`}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default PilgrimPath
