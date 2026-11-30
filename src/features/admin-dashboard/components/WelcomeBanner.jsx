import React from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '../../../components/ui'
import BackendStatus from './BackendStatus'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

/** Command Center opener: greeting, today's date and the one thing to do next. */
const WelcomeBanner = ({ name, status, pending, onReview, onCreate }) => {
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  return (
    <section data-reveal className="panel-soft relative mb-6 overflow-hidden rounded-3xl border border-line p-6 text-ink shadow-card sm:p-8">
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-saffron-dark">
            <CalendarDays size={14} aria-hidden="true" /> {today}
          </p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.6rem)] font-semibold leading-tight">{greeting()}, {name}</h1>
          <p className="mt-2 max-w-xl text-[15px] text-ink-muted">
            {pending > 0
              ? `${pending} request${pending === 1 ? '' : 's'} waiting for your decision. Everything else is running smoothly.`
              : 'Nothing is waiting on you. Here is how the community is doing.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <BackendStatus status={status} />
          {pending > 0 && <Button variant="secondary" onClick={onReview}>Review requests</Button>}
          <Button onClick={onCreate}>New event</Button>
        </div>
      </div>
    </section>
  )
}

export default WelcomeBanner
