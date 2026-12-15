import React from 'react'
import { cn } from '../../lib/utils'

const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <div className={cn('flex flex-col items-center justify-center relative overflow-hidden rounded-3xl border border-dashed border-saffron/30 bg-white px-6 py-14 text-center', className)}>
    {Icon && (
      <span className="relative mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-saffron-50 text-saffron-dark shadow-premium-xl ring-8 ring-saffron/5">
        <span aria-hidden="true" className="absolute -inset-3 rounded-full border border-dashed border-saffron/25" />
        <Icon size={30} aria-hidden="true" />
      </span>
    )}
    <h3 className="font-display text-[18px] font-semibold text-ink">{title}</h3>
    {description && <p className="mt-1.5 max-w-sm text-[14px] text-ink-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

export default EmptyState
