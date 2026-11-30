import { useRef } from 'react'
import { gsap, useGSAP, enter, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

/**
 * Reveals the children matching `selector`, staggered. Attach the returned ref
 * to the section that owns them. Re-runs when `deps` change (e.g. data
 * arrives), but only touches elements not yet revealed, and later batches use
 * the soft entrance, so content already on screen never blinks.
 * No-op under prefers-reduced-motion.
 */
export const useReveal = ({ selector = '[data-reveal]', y = 18, stagger = 0.06, delay = 0, deps = [] } = {}) => {
  const scope = useRef(null)
  const first = useRef(true)
  useGSAP(() => {
    if (prefersReducedMotion() || !scope.current) return
    const targets = Array.from(scope.current.querySelectorAll(selector)).filter((el) => !el.hasAttribute('data-revealed'))
    if (!targets.length) return
    targets.forEach((el) => el.setAttribute('data-revealed', ''))
    // On screen now: enter immediately. Further down: reveal as it scrolls into view.
    const inView = (el) => el.getBoundingClientRect().top < window.innerHeight * 0.92
    const now = targets.filter(inView)
    const later = targets.filter((el) => !now.includes(el))
    enter(now, { first: first.current, y, stagger, delay })
    first.current = false
    if (later.length) {
      gsap.set(later, { autoAlpha: 0, y: y + 10 })
      ScrollTrigger.batch(later, {
        start: 'top 92%', once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform,opacity,visibility' }),
      })
    }
  }, { scope, dependencies: deps })
  return scope
}
