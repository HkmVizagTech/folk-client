import React, { useRef } from 'react'
import { ShieldCheck, Sparkles, HeartHandshake, CalendarHeart } from 'lucide-react'
import { cn } from '../../../lib/utils'
import Photo from '../../../components/ui/Photo'
import { gsap, useGSAP, EASE, prefersReducedMotion } from '../../../lib/motion'

const MEMBER_POINTS = [
  { icon: Sparkles, text: 'Log your daily sadhana and track progress' },
  { icon: CalendarHeart, text: 'Join events, programs and seva opportunities' },
  { icon: HeartHandshake, text: 'Stay connected with the devotee community' },
]
const ADMIN_POINTS = [
  { icon: ShieldCheck, text: 'Full control of events, devotees and seva' },
  { icon: Sparkles, text: 'Attendance, payments and reports in one place' },
]

const BrandPanel = ({ admin }) => {
  const points = admin ? ADMIN_POINTS : MEMBER_POINTS
  return (
    <aside
      data-auth-panel
      className={cn('relative hidden lg:sticky lg:top-0 lg:flex lg:h-screen flex-col gap-6 overflow-hidden p-10 xl:p-14 text-ink', admin ? 'bg-blush' : 'bg-sand')}
    >
      <img src="/folk_logo_blue.png" alt="FOLK Vizag" className="h-12 w-auto self-start" />

      <div className="max-w-md flex-none">
        <p className="kicker mb-4">{admin ? 'Control Portal' : 'The divine journey begins'}</p>
        <h2 className="font-display text-[34px] xl:text-[40px] font-semibold leading-[1.15] tracking-tight">
          {admin ? 'Run the community with clarity.' : 'Grow in devotion, together.'}
        </h2>
        <ul className="mt-7 space-y-4">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} data-auth-point className="flex items-start gap-3 text-[15.5px] text-ink-soft">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-navy">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span className="pt-1.5">{text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* The photo takes whatever height is left, so the panel always fits the screen without scrolling. */}
      <Photo name="auth-main" position="72% 60%" alt="" className="min-h-0 w-full flex-1 rounded-3xl shadow-card ring-4 ring-white" />
      <p className="text-[13px] text-ink-muted">&copy; FOLK Vizag. Hare Krishna.</p>
    </aside>
  )
}

/**
 * Split-screen auth layout: brand panel (desktop) + centred form column.
 * `variant="admin"` swaps to the deeper maroon control-portal treatment.
 */
const AuthShell = ({ variant = 'member', title, description, badge, children, footer, width = 'max-w-md' }) => {
  const scope = useRef(null)
  const admin = variant === 'admin'

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const tl = gsap.timeline({ defaults: { ease: EASE } })
    tl.from('[data-auth-panel]', { autoAlpha: 0, x: -24, duration: 0.7 })
      .from('[data-auth-point]', { autoAlpha: 0, x: -16, stagger: 0.1, duration: 0.45 }, '-=0.35')
      .from('[data-auth-card]', { autoAlpha: 0, y: 24, duration: 0.6, clearProps: 'all' }, 0.1)
      .from('[data-auth-item]', { autoAlpha: 0, y: 12, stagger: 0.06, duration: 0.4, clearProps: 'all' }, 0.3)
  }, { scope })

  return (
    <div ref={scope} className="min-h-screen bg-paper lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <BrandPanel admin={admin} />
      <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:py-6">
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-marigold/10 to-transparent lg:hidden" aria-hidden="true" />
        <div data-auth-card className={cn('relative w-full', width)}>
          <div className="mb-8 text-center lg:text-left">
            <img src="/folk_logo_blue.png" alt="FOLK Vizag" className="mx-auto mb-6 h-12 w-auto lg:hidden" />
            {badge && (
              <span data-auth-item className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/10 text-navy">
                {badge}
              </span>
            )}
            <h1 data-auth-item className="font-display text-[28px] sm:text-[32px] font-semibold leading-tight text-navy">{title}</h1>
            {description && <p data-auth-item className="mt-2 text-[15px] sm:text-[16px] text-ink-muted">{description}</p>}
          </div>
          <div data-auth-item className="rounded-2xl border border-line/80 bg-white p-5 shadow-card sm:p-7">
            {children}
          </div>
          {footer && <div data-auth-item className="mt-6 text-center text-[13px] text-ink-muted">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

export default AuthShell
