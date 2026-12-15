import React from 'react'
import { cn } from '../../lib/utils'
import { useCountUp } from '../../hooks/useCountUp'

const TONES = {
  saffron: { card: 'bg-saffron-100', tile: 'text-saffron-dark' },
  maroon: { card: 'bg-blush', tile: 'text-navy' },
  gold: { card: 'bg-marigold-light/55', tile: 'text-marigold-dark' },
  leaf: { card: 'bg-leaf-100', tile: 'text-leaf-dark' },
  coral: { card: 'bg-coral-100', tile: 'text-coral-dark' },
  green: { card: 'bg-leaf-100', tile: 'text-leaf-dark' },
}

/** KPI tile. Numeric `value` counts up; strings render as given. */
const StatCard = ({ label, value, sub, icon: Icon, tone = 'saffron', onClick, className }) => {
  const numeric = typeof value === 'number'
  const counted = useCountUp(numeric ? value : 0)
  const t = TONES[tone] || TONES.saffron
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      data-reveal
      className={cn(
        'group relative w-full overflow-hidden rounded-3xl p-4 sm:p-6 text-left', t.card,
        'transition-transform duration-300 hover:-translate-y-0.5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-[11px] font-semibold uppercase leading-snug tracking-[0.05em] text-ink-muted sm:text-[12px] sm:tracking-label">{label}</p>
        {Icon && (
          <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white max-[359px]:hidden sm:h-11 sm:w-11', t.tile)}>
            <Icon size={19} aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-[26px] sm:mt-4 sm:text-[36px] font-semibold leading-none tabular-nums text-ink break-words">{numeric ? counted.toLocaleString('en-IN') : value}</p>
      {sub && <p className="mt-2.5 text-[13px] text-ink-muted">{sub}</p>}
    </Comp>
  )
}

export default StatCard
