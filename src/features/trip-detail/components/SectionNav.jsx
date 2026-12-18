import { useEffect, useState } from 'react'
import { cn } from '../../../lib/utils'

/**
 * Sticky in-page menu: lists only the sections this yatra actually has and
 * highlights the one being read. Hidden when there is little to navigate.
 */
const SectionNav = ({ items, topClass = 'top-4' }) => {
  const [active, setActive] = useState(items[0]?.id)
  const key = items.map((i) => i.id).join('|')

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean)
    if (!els.length || !('IntersectionObserver' in window)) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-25% 0px -60% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  if (items.length < 3) return null
  const go = (e, id) => {
    e.preventDefault()
    const el = document.getElementById(id)
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -96 })
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <nav aria-label="On this page" className={cn('sticky z-20 -mx-4 bg-white/95 px-4 py-2 backdrop-blur sm:mx-0 sm:px-0', topClass)}>
      <ul className="scrollbar-hide flex gap-2 overflow-x-auto">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              onClick={(e) => go(e, i.id)}
              aria-current={active === i.id ? 'true' : undefined}
              className={cn('inline-flex min-h-[44px] items-center rounded-full px-5 text-[14.5px] font-semibold transition-colors', active === i.id ? 'bg-navy text-white' : 'bg-sand text-ink-muted hover:text-ink')}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default SectionNav
