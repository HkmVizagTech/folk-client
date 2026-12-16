import React, { useRef } from 'react'
import { cn } from '../../../lib/utils'
import Photo from '../../../components/ui/Photo'
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../../lib/motion'

const MOSAIC = {
  member: [['club-chants', 'Kirtan nights'], ['seva-meals', 'Seva & prasadam'], ['residency-morning', 'Sanctified mornings']],
  admin: [['workshop-mind', 'Weekly FOLK class'], ['guide-mentor', 'Guidance & mentoring'], ['workshop-classroom', 'Mind & life workshops']],
}

const Tile = ({ name, label, className }) => (
  <figure className={cn('relative overflow-hidden rounded-[1.75rem]', className)}>
    <Photo name={name} alt="" className="h-full w-full" />
    <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3.5 py-1.5 text-[12.5px] font-semibold text-ink shadow-premium-sm">{label}</figcaption>
  </figure>
)

/** Two full-frame photos, offset like a Pinterest board. Shown at their natural 3:2 shape, so nobody is cropped. */
const Mosaic = ({ admin }) => {
  const [a, b] = MOSAIC[admin ? 'admin' : 'member']
  return (
    <div data-auth-panel className="absolute inset-0 flex flex-col justify-center gap-5 p-8 xl:p-10">
      <Tile name={a[0]} label={a[1]} className="aspect-[3/2] w-[80%] shrink-0" />
      <Tile name={b[0]} label={b[1]} className="aspect-[3/2] w-[80%] shrink-0 self-end" />
    </div>
  )
}

/**
 * Auth layout: a golden canvas with one large rounded card. The form sits on the left, a photo mosaic of FOLK life
 * on the right. Phones show the form alone under a slim photo strip.
 */
const AuthShell = ({ variant = 'member', title, description, badge, children, footer, width = 'max-w-md' }) => {
  const scope = useRef(null)
  const admin = variant === 'admin'

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const tl = gsap.timeline({ defaults: { ease: EASE } })
    tl.from('[data-auth-card]', { autoAlpha: 0, y: 24, duration: 0.6, clearProps: 'all' })
      .from('[data-auth-panel]', { autoAlpha: 0, x: 24, duration: 0.7, clearProps: 'all' }, 0.1)
      .from('[data-auth-item]', { autoAlpha: 0, y: 12, stagger: 0.06, duration: 0.4, clearProps: 'all' }, 0.3)
  }, { scope })

  return (
    <div ref={scope} className="relative flex min-h-screen items-center overflow-hidden bg-saffron-50 px-3 py-6 sm:px-6 sm:py-10">
      {/* Flat decorative shapes: soft pastel discs and a rounded tile, no gradients. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute -left-24 -top-24 h-[360px] w-[360px] rounded-full bg-saffron-100" />
        <span className="absolute -bottom-32 left-[8%] h-[300px] w-[300px] rounded-full bg-sage/70" />
        <span className="absolute -right-20 top-[12%] h-[320px] w-[320px] rounded-[3rem] bg-blush/80" />
        <span className="absolute -bottom-20 right-[6%] h-[240px] w-[240px] rounded-full bg-saffron-100" />
        <span className="absolute left-[46%] top-10 h-5 w-5 rounded-full bg-marigold/60" />
        <span className="absolute bottom-16 left-[30%] h-3 w-3 rounded-full bg-saffron/50" />
      </div>
      <div className="relative mx-auto grid w-full max-w-[1180px] overflow-hidden rounded-[2.25rem] bg-white shadow-premium-xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <main className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div data-auth-card className={cn('w-full', width)}>
            <a href="/" aria-label="FOLK Vizag home" className="inline-block">
              <img src="/folk_logo_blue.png" alt="FOLK Vizag" className="mb-8 h-14 w-auto" />
            </a>
            {badge && (
              <span data-auth-item className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-100 text-saffron-dark">{badge}</span>
            )}
            <p data-auth-item className="kicker mb-2">{admin ? 'Control portal' : 'FOLK Vizag'}</p>
            <h1 data-auth-item className="font-display text-[30px] font-semibold leading-tight tracking-tight text-ink sm:text-[36px]">{title}</h1>
            {description && <p data-auth-item className="mt-2 text-[15.5px] leading-relaxed text-ink-muted">{description}</p>}
            <div data-auth-item className="mt-7">{children}</div>
            {footer && <div data-auth-item className="mt-6 text-[13px] text-ink-muted">{footer}</div>}
          </div>
        </main>
        <aside className="relative hidden min-h-[680px] overflow-hidden bg-saffron-100 lg:block">
          <Mosaic admin={admin} />
        </aside>
      </div>
    </div>
  )
}

export default AuthShell
