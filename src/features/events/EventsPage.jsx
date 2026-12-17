import React, { useEffect, useState } from 'react'
import { consumeOpen } from '../../lib/openOnce'
import { CalendarDays, CalendarX, Plus, Ticket, Users } from 'lucide-react'
import { Page, PageHeader, StatCard, EmptyState } from '../../components/common'
import { Button, Tabs } from '../../components/ui'
import EventModal from '../../components/events/EventModal'
import CalendarView from '../calendar/CalendarView'
import { useEventsData } from './hooks/useEventsData'
import { useRsvp } from './hooks/useRsvp'
import CategoryTabs from './components/CategoryTabs'
import EventShowcase from './components/EventShowcase'
import EventsSkeleton from './components/EventsSkeleton'

const CAN_CREATE = ['admin', 'folks_head']

/**
 * Everything that is on, in one place: a list of upcoming events to say yes to,
 * or the same events laid out on a month calendar.
 */
const EventsPage = ({ initialView = 'list' }) => {
  const { user, events, filtered, registrations, loading, category, setCategory } = useEventsData()
  const rsvp = useRsvp({ user, registrations })
  const [creating, setCreating] = useState(false)
  const [view, setView] = useState(initialView)
  useEffect(() => { if (CAN_CREATE.includes(user?.role) && consumeOpen('event')) setCreating(true) }, [user?.role])

  // Opening /calendar while this page is already showing should still switch to it.
  useEffect(() => setView(initialView), [initialView])

  const expected = events.reduce((sum, e) => sum + rsvp.attendingFor(e), 0)
  const calendar = view === 'calendar'

  return (
    <Page revealKey={`${loading}-${view}`}>
      <PageHeader
        kicker="What is on"
        title="Events"
        description={calendar
          ? 'Tap a day to see what is on. Switch back to the list to say you are coming.'
          : 'See what is coming up and tell us if you can come. Show your QR ticket at the door.'}
        actions={CAN_CREATE.includes(user?.role) && (
          <Button onClick={() => setCreating(true)}><Plus size={18} aria-hidden="true" /> Create event</Button>
        )}
      />

      <div data-reveal className="mb-6">
        <Tabs value={view} onValueChange={setView}>
          <Tabs.List aria-label="How to view events">
            <Tabs.Trigger value="list">Upcoming</Tabs.Trigger>
            <Tabs.Trigger value="calendar">Calendar</Tabs.Trigger>
          </Tabs.List>
        </Tabs>
      </div>

      {calendar ? <CalendarView /> : loading ? <EventsSkeleton /> : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            <StatCard label="Events" value={events.length} icon={CalendarDays} tone="saffron" />
            <StatCard label="You are going" value={rsvp.goingCount} icon={Ticket} tone="green" />
            <StatCard label="Members expected" value={expected} icon={Users} tone="gold" className="hidden lg:block" />
          </div>

          <div data-reveal className="mb-6">
            <CategoryTabs value={category} onChange={setCategory} />
          </div>

          {filtered.length === 0 ? (
            <div data-reveal>
              <EmptyState icon={CalendarX} title="No gatherings found" description="Try another category, or check back soon for new programs." />
            </div>
          ) : (
            <EventShowcase events={filtered} featured={category === 'All'} rsvp={rsvp} resetKey={category} />
          )}
        </>
      )}

      <EventModal open={creating} onClose={() => setCreating(false)} />
    </Page>
  )
}

export default EventsPage
