import React from 'react'
import { CalendarDays, Clock3 } from 'lucide-react'
import { dayLabel, timeLabel } from '../lib/format'

/** A class in one glance: its day and time (in the residency's own timezone). */
const ClassCard = ({ cls, tz, label = "Today's class" }) => {
  if (!cls) return null
  return (
    <div className="rounded-xl border border-line bg-saffron-50/60 px-4 py-3 text-left">
      <p className="text-[12px] font-semibold uppercase tracking-label text-saffron-dark">{label}</p>
      {cls.title && <p className="mt-0.5 text-[15px] font-semibold text-ink">{cls.title}</p>}
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-ink-soft">
        <span className="inline-flex items-center gap-1"><CalendarDays size={14} aria-hidden="true" />{dayLabel(cls.startsAt, tz)}</span>
        <span className="inline-flex items-center gap-1"><Clock3 size={14} aria-hidden="true" />{timeLabel(cls.startsAt, tz)}</span>
      </p>
    </div>
  )
}

export default ClassCard
