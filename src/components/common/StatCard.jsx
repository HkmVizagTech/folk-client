import React from 'react'
import { cn } from '../../lib/utils'
import { useCountUp } from '../../hooks/useCountUp'

const TONES = {
  saffron: { tile: 'bg-saffron-50 text-saffron-dark', bar: 'bg-saffron' },
  maroon: { tile: 'bg-navy-50 text-navy', bar: 'bg-navy' },
  gold: { tile: 'bg-marigold-light/30 text-marigold-dark', bar: 'bg-marigold' },
  leaf: { tile: 'bg-leaf-50 text-leaf-dark', bar: 'bg-leaf' },
  coral: { tile: 'bg-coral-50 text-coral-dark', bar: 'bg-coral' },
  green: { tile: 'bg-leaf-50 text-leaf-dark', bar: 'bg-leaf' },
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
        'group relative w-full overflow-hidden rounded-2xl border border-line/80 bg-white p-4 sm:p-5 text-left shadow-card',
        onClick && 'transition-all duration-300 hover:border-ink/20 hover:shadow-premium-xl',
        className,
      )}
    >
            <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-[11px] font-semibold uppercase leading-snug tracking-[0.05em] text-ink-muted sm:text-[12px] sm:tracking-label">{label}</p>
        {Icon && (
          <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl max-[359px]:hidden sm:h-10 sm:w-10', t.tile)}>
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
