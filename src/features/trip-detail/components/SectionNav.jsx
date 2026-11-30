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
    <nav aria-label="On this page" className={cn('sticky z-30 -mx-4 border-b border-line bg-white px-4 sm:mx-0 sm:px-0', topClass)}>
      <ul className="scrollbar-hide flex gap-6 overflow-x-auto sm:gap-8">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <a
              href={`#${i.id}`}
              onClick={(e) => go(e, i.id)}
              aria-current={active === i.id ? 'true' : undefined}
              className={cn('relative inline-flex min-h-[48px] items-center text-[14.5px] font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors', active === i.id ? 'text-navy after:bg-navy' : 'text-ink-muted after:bg-transparent hover:text-ink')}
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
