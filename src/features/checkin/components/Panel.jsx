import React from 'react'
import { cn } from '../../../lib/utils'

/** The white card every step sits in. */
const Panel = ({ icon: Icon, tone = 'maroon', title, children, className }) => (
  <section className={cn('rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(43,31,23,0.04)] sm:p-6', className)}>
    {Icon && (
      <span className={cn('mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full', tone === 'green' ? 'bg-emerald-50 text-emerald-700' : tone === 'saffron' ? 'bg-saffron-50 text-saffron-dark' : 'bg-navy-50 text-navy')}>
        <Icon size={24} aria-hidden="true" />
      </span>
    )}
    {title && <h2 className="text-center font-display text-[19px] font-semibold text-ink [overflow-wrap:anywhere]">{title}</h2>}
    <div className={cn(title && 'mt-3')}>{children}</div>
  </section>
)

export default Panel
