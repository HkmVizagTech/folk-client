import React from 'react'
import { CalendarHeart, Clock3, MapPin } from 'lucide-react'
import ClassCard from './ClassCard'
import { timeLabel } from '../lib/format'

/** One residency event that is taking attendance: its details, and that it is marked separately from the class. */
export const EventCard = ({ event, tz, done }) => (
  <div className="rounded-xl border border-line bg-sage/60 px-4 py-3 text-left">
    <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-label text-leaf-dark">
      <CalendarHeart size={13} aria-hidden="true" />{done ? 'Event attendance marked' : 'Event today'}
    </p>
    <p className="mt-0.5 text-[15px] font-semibold text-ink">{event.title}</p>
    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-ink-soft">
      <span className="inline-flex items-center gap-1"><Clock3 size={14} aria-hidden="true" />{timeLabel(event.startsAt, tz)}</span>
      {event.location && <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{event.location}</span>}
    </p>
    {event.description && <p className="mt-1.5 text-[13.5px] leading-snug text-ink-muted">{event.description}</p>}
  </div>
)

/** What this scan will mark: today's class and/or the residency's events, each counted on its own. */
const TodayCards = ({ ctx, tz }) => {
  const events = ctx?.events || []
  const showClass = ctx?.session && !ctx.eventOnly
  return (
    <div className="space-y-3">
      {showClass && <ClassCard cls={ctx.session} tz={tz} label={events.length ? 'Regular class attendance' : "Today's class"} />}
      {ctx?.eventOnly && <p className="rounded-xl bg-paper px-4 py-2.5 text-center text-[13px] text-ink-muted">There is no class right now. This scan marks the event only.</p>}
      {events.map((e) => <EventCard key={e.id} event={e} tz={tz} />)}
      {showClass && events.length > 0 && <p className="text-center text-[12.5px] text-ink-muted">One scan marks both: the class and the event are counted separately.</p>}
    </div>
  )
}

export default TodayCards
