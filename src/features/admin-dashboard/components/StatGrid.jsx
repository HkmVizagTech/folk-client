import React from 'react'
import { StatCard } from '../../../components/common'
import { Users, Calendar, ClipboardCheck, Heart, Building2, Bus, HeartHandshake, CalendarClock } from 'lucide-react'
import { useWeeklySchedule } from '../../weekly-schedule/hooks/useWeeklySchedule'
import { joinedThisWeek, plural } from '../lib/summary'

const StatGrid = ({ data, onNavigate, user }) => {
  const { users, events, requests, sevas, pendingHostelBookings, activeHostelListings, pendingTripRegs, upcomingTrips } = data
  const { programs } = useWeeklySchedule()
  const awaitingGuide = users.filter((u) => u.role !== 'admin' && u.role !== 'folks_head' && !u.guideId).length
  const volunteers = sevas.reduce((acc, s) => acc + (s.countRegistered || 0), 0)

  const stats = [
    { label: 'Total members', value: users.length, sub: `+${joinedThisWeek(users)} this week`, icon: Users, tone: 'maroon', tab: 'devotees' },
    { label: 'Upcoming events', value: events.length, sub: events[0] ? `Next: ${events[0].title}` : 'No events scheduled', icon: Calendar, tone: 'gold', tab: 'events' },
    { label: 'Pending requests', value: requests.length, sub: 'Action required', icon: ClipboardCheck, tone: 'saffron', tab: 'accommodation' },
    { label: 'Seva volunteers', value: volunteers, sub: `${plural(sevas.length, 'active seva')}`, icon: Heart, tone: 'saffron', tab: 'seva' },
    { label: 'Residency bookings', value: pendingHostelBookings.length, sub: `${plural(activeHostelListings.length, 'listing')} live`, icon: Building2, tone: 'green', tab: 'hostels' },
    { label: 'Awaiting a guide', value: awaitingGuide, sub: awaitingGuide ? 'Match them to a guide' : 'Everyone has a guide', icon: HeartHandshake, tone: 'coral', tab: 'my-members' },
    { label: 'Weekly programs', value: programs.length, sub: programs.length ? 'On the weekly schedule' : 'Not set yet', icon: CalendarClock, tone: 'leaf', tab: 'schedule' },
    { label: 'Trip registrations', value: pendingTripRegs.length, sub: `${plural(upcomingTrips.length, 'upcoming yatra')}`, icon: Bus, tone: 'maroon', tab: 'trips-admin' },
  ]

  const isAdmin = user?.role === 'admin'
  const myId = user?.uid || user?.id
  const mine = users.filter((u) => u.guideId && u.guideId === myId).length
  const shown = isAdmin ? stats : [
    { label: 'My members', value: mine, sub: mine ? 'People you guide' : 'Add or claim members', icon: HeartHandshake, tone: 'maroon', tab: 'my-members' },
    { label: 'Upcoming events', value: events.length, sub: events[0] ? `Next: ${events[0].title}` : 'No events scheduled', icon: Calendar, tone: 'gold', tab: 'events' },
    { label: 'Weekly programs', value: programs.length, sub: programs.length ? 'On the weekly schedule' : 'Not set yet', icon: CalendarClock, tone: 'leaf', tab: 'schedule' },
    { label: 'All members', value: users.length, sub: `+${joinedThisWeek(users)} this week`, icon: Users, tone: 'saffron', tab: 'devotees' },
  ]

  return (
    <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {shown.map(({ tab, ...s }) => (
        <StatCard key={s.label} {...s} onClick={() => onNavigate(tab)} className="[&_p:last-child]:truncate" />
      ))}
    </div>
  )
}

export default StatGrid
