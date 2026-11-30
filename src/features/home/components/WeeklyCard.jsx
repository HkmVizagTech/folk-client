import React from 'react'
import { CalendarClock, Clock, MapPin } from 'lucide-react'
import { Skeleton } from '../../../components/ui'
import { useWeeklySchedule } from '../../weekly-schedule/hooks/useWeeklySchedule'
import { nextUp, timeRange, whenLabel } from '../../weekly-schedule/lib/schedule'
import Panel from './Panel'

/** The next standing weekly program. Renders nothing until an admin has set the schedule. */
const WeeklyCard = ({ onAll }) => {
  const { programs, loading } = useWeeklySchedule()
  const next = nextUp(programs)
  if (!loading && !next) return null
  return (
    <Panel title="This week at FOLK" action="Full schedule" onAction={onAll}>
      {loading ? <Skeleton className="h-20 rounded-xl" /> : (
        <div className="flex items-start gap-3 sm:gap-4">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf-50 text-leaf-dark sm:h-12 sm:w-12"><CalendarClock size={20} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-[12px] font-bold uppercase tracking-label text-leaf-dark">{whenLabel(next.inDays, next.program)}</p>
            <p className="user-text mt-0.5 font-display text-[17px] font-semibold leading-snug text-ink sm:text-[18px]">{next.program.title}</p>
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-ink-soft sm:text-[14px]"><Clock size={14} aria-hidden="true" />{timeRange(next.program)}</p>
            {next.program.location && <p className="mt-1 flex items-start gap-1.5 text-[13px] text-ink-soft sm:text-[14px]"><MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" /><span className="user-text min-w-0">{next.program.location}</span></p>}
          </div>
        </div>
      )}
    </Panel>
  )
}

export default WeeklyCard
