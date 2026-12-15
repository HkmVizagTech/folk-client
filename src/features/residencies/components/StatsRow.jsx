import React from 'react'
import { CalendarClock, TrendingUp, Users } from 'lucide-react'
import { StatCard } from '../../../components/common'
import { classWhen } from '../lib/format'

const StatsRow = ({ data }) => {
  const next = data.upcoming.find((c) => c.status === 'scheduled')
  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      <StatCard label="Members" value={data.memberCount} sub="in this residency" icon={Users} tone="maroon" />
      <StatCard label="Average present" value={data.totals.averagePresent} sub={data.totals.sessions ? `last ${data.totals.sessions} classes` : 'no classes yet'} icon={TrendingUp} tone="green" />
      <StatCard label="Next class" value={next ? next.date.slice(5).split('-').reverse().join('/') : '—'} sub={next ? classWhen(next, data.residency.timezone) : 'Not scheduled'} icon={CalendarClock} tone="saffron" />
    </div>
  )
}

export default StatsRow
