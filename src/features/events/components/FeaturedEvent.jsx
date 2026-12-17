import React from 'react'
import TempleChip from '../../../components/events/TempleChip'
import { Calendar, MapPin, Users } from 'lucide-react'
import { Badge, Card } from '../../../components/ui'
import Photo from '../../../components/ui/Photo'
import { ATTENDING, dateParts } from '../lib/events'
import RsvpControl from './RsvpControl'
import TicketChip from './TicketChip'
import EventActions from './EventActions'

const Fact = ({ icon: Icon, label, children }) => (
  <div className="flex items-center gap-3">
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-navy">
      <Icon size={18} aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-label text-ink-muted">{label}</p>
      <p className="text-[15px] font-semibold text-ink">{children}</p>
    </div>
  </div>
)

/** The next event on the calendar: photo on one side, details and RSVP on the other. */
const FeaturedEvent = ({ event, registration, attendingCount, busy, onRsvp }) => {
  const parts = dateParts(event)
  return (
    <Card data-card padded={false} className="group grid overflow-hidden md:grid-cols-[1.05fr_1fr]">
      <div className="relative min-h-[240px] md:min-h-[360px]">
        <Photo name="event-featured" fallback={event.img} alt="" className="absolute inset-0 h-full w-full" imgClassName="transition-transform duration-1000 group-hover:scale-105" />
      </div>
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-navy text-white">Next up</Badge>
          <TempleChip event={event} />
          <Badge className="border border-line bg-paper text-ink-soft">{event.category}</Badge>
        </div>
        <h2 className="user-text font-display text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-[1.15] tracking-tight text-ink">{event.title}</h2>
        <div className="flex flex-col gap-4">
          <Fact icon={Calendar} label="Date & time">{parts ? `${parts.weekday}, ${parts.day} ${parts.month} · ${parts.time}` : event.date}</Fact>
          {event.location && <Fact icon={MapPin} label="Venue">{event.location}</Fact>}
          <Fact icon={Users} label="Expected">{attendingCount} members</Fact>
        </div>
        <EventActions event={event} />
        <div className="mt-auto flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-end sm:justify-between">
          <RsvpControl status={registration?.status} busy={busy} onChoose={onRsvp} />
          {registration?.status === ATTENDING && registration.token && <TicketChip token={registration.token} />}
        </div>
      </div>
    </Card>
  )
}

export default FeaturedEvent
