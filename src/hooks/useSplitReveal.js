import { useRef } from 'react'
import { gsap, useGSAP, SplitText, prefersReducedMotion } from '../lib/motion'

/**
 * Headline reveal: the element's lines rise out of a mask when it scrolls into
 * view. Attach the ref to the heading itself. Reverted cleanly on unmount.
 */
export const useSplitReveal = ({ start = 'top 85%', stagger = 0.1, deps = [] } = {}) => {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion() || !ref.current) return
    SplitText.create(ref.current, {
      type: 'lines', mask: 'lines', maskClass: 'split-mask', autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 110, duration: 0.9, ease: 'power4.out', stagger,
        scrollTrigger: { trigger: ref.current, start, once: true },
      }),
    })
  }, { scope: ref, dependencies: deps })
  return ref
}
