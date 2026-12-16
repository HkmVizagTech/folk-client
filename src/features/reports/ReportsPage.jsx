import React, { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { Page, PageHeader } from '../../components/common'
import { Button, Select, Skeleton } from '../../components/ui'
import { stagePalette } from '../staff-common/lib/chartTheme'
import { useReportStats } from './hooks/useReportStats'
import { PERIODS } from './lib/reportStats'
import { exportReport } from './lib/exportReport'
import ReportStats from './components/ReportStats'
import BarChartCard from './components/BarChartCard'
import GuidesTable from './components/GuidesTable'
import BirthdayCard from './components/BirthdayCard'
import ReportDetailModal, { memberRow } from './components/ReportDetailModal'
import { toDate } from '../../lib/dates'

// A guide row opens that guide's members, flagging who has gone quiet.
const guidesDetail = (lists, stats, members) => {
  for (const g of stats.guides) {
    const theirs = members.filter((m) => m.guideId === g.id && !m.isStaff)
    lists[`guide:${g.id}`] = { title: `${g.name}'s members`, description: `${g.members} members · ${g.quiet} quiet for 7+ days`, rows: theirs.map((m) => memberRow(m)) }
  }
}

const ReportsPage = () => {
  const r = useReportStats()
  const { stats } = r
  const [open, setOpen] = useState(null)
  const nameOf = useMemo(() => new Map(r.members.map((m) => [m.id, m])), [r.members])

  // Each tile opens the full list behind its number.
  const detail = useMemo(() => {
    const day = (v) => { const d = toDate(v); return d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '' }
    const lists = {
      members: { title: 'All members', description: `${r.people.length} FOLK members`, rows: r.people.map((m) => memberRow(m)) },
      new: { title: 'New in this period', description: 'Members who joined in the chosen period', rows: stats.newcomers.map((m) => memberRow(m)) },
      chanting: { title: 'Chanted this week', description: 'Logged japa in the last 7 days', rows: stats.chanting.map((m) => memberRow(m)) },
      noGuide: { title: 'Without a guide', description: 'Members not yet assigned to a devotee (guide)', rows: stats.noGuide.map((m) => memberRow(m)) },
      checkins: {
        title: 'Program check-ins', description: 'Every check-in in the chosen period',
        rows: stats.checkins.map((a, i) => {
          const m = nameOf.get(a.userId)
          return { key: a.id || i, title: a.userName || a.name || m?.displayName || 'Member', phone: m?.phone, chips: [a.session || a.eventTitle || 'Program', day(a.createdAt), m?.guideName && `Guide: ${m.guideName}`].filter(Boolean) }
        }),
      },
    }
    guidesDetail(lists, stats, r.members)
    return lists
  }, [r.people, r.members, stats, nameOf])
  const cur = open ? detail[open] : null

  return (
    <Page width="max-w-7xl" className="pb-10" revealKey={r.loading}>
      <PageHeader
        kicker="Insights"
        title="Reports"
        description={`${r.isAdmin ? 'All of FOLK Vizag.' : 'Your members.'} Generated from live data.`}
        actions={<>
          <Select aria-label="Period" className="w-auto min-w-[10rem]" value={r.period} onChange={(e) => r.setPeriod(e.target.value)}>
            {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <Button variant="secondary" onClick={() => exportReport(r)}><Download size={16} aria-hidden="true" /> CSV</Button>
        </>}
      />

      {r.loading ? (
        <div className="space-y-4" aria-busy="true"><Skeleton className="h-28 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>
      ) : (
        <div className="space-y-6">
          <ReportStats people={r.people} stats={stats} onOpen={setOpen} />
          <div className="grid gap-6 lg:grid-cols-2">
            <BarChartCard title="Members by stage" data={stats.byStage} colors={stagePalette} emptyText="No members yet." />
            <BarChartCard title="Check-ins by program" description="Busiest programs in this period" data={stats.programs} emptyText="No check-ins in this period." />
          </div>
          {r.isAdmin && stats.guides.length > 0 && <GuidesTable guides={stats.guides} onOpen={(id) => setOpen(`guide:${id}`)} />}
          {stats.birthdays.length > 0 && <BirthdayCard people={stats.birthdays} />}
        </div>
      )}

      <ReportDetailModal open={!!cur} title={cur?.title || ''} description={cur?.description} rows={cur?.rows || []} onClose={() => setOpen(null)} />
    </Page>
  )
}

export default ReportsPage
