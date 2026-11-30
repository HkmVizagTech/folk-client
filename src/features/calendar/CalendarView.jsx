import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
// Shared with the Events feature, so it stays where it is.
import EventModal from '../../components/events/EventModal'
import { longDayLabel } from './lib/monthGrid'
import { useCalendar } from './hooks/useCalendar'
import CalendarToolbar from './components/CalendarToolbar'
import MonthGrid from './components/MonthGrid'
import DayPanel from './components/DayPanel'
import UpcomingMine from './components/UpcomingMine'
import Observances from './components/Observances'

/**
 * The month calendar, without a page around it: the Events page shows it as
 * its "Calendar" view. Tap a day to see what is on; staff can add a program to it.
 */
const CalendarView = () => {
  const { user } = useAuth()
  const isStaff = user?.role === 'admin' || user?.role === 'folks_head'
  const cal = useCalendar(user, isStaff)
  const [editing, setEditing] = useState(null) // { event } | { date }

  return (
    <div className="space-y-5">
      {isStaff && <CalendarToolbar onlyMine={cal.onlyMine} onChange={cal.setOnlyMine} />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 [&>*]:min-w-0">
        <MonthGrid
          cursor={cal.cursor}
          cells={cal.cells}
          byDay={cal.byDay}
          selected={cal.selected}
          todayKey={cal.todayKey}
          onSelect={cal.setSelected}
          onMove={cal.move}
          onToday={cal.goToday}
        />
        <DayPanel
          label={longDayLabel(cal.selected)}
          events={cal.byDay.get(cal.selected) || []}
          loading={cal.loading && !cal.events.length}
          user={user}
          isStaff={isStaff}
          onEdit={(event) => setEditing({ event })}
          onAdd={() => setEditing({ date: cal.selected })}
        />
      </div>

      {cal.upcomingMine.length > 0 && <UpcomingMine events={cal.upcomingMine} onPick={cal.focusEvent} />}
      <Observances />

      <EventModal open={!!editing} onClose={() => setEditing(null)} event={editing?.event || null} defaultDate={editing?.date || ''} />
    </div>
  )
}

export default CalendarView
