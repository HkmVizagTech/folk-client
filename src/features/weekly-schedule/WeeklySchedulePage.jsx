import React, { useState } from 'react'
import { CalendarClock, Plus } from 'lucide-react'
import { Button, Card, Skeleton } from '../../components/ui'
import { EmptyState, Page, PageHeader } from '../../components/common'
import { useAuth } from '../../hooks/useAuth'
import { BLANK, nextUp, timeRange, whenLabel } from './lib/schedule'
import { useWeeklySchedule } from './hooks/useWeeklySchedule'
import ScheduleBoard from './components/ScheduleBoard'
import ProgramFormModal from './components/ProgramFormModal'

const NextUp = ({ next }) => (
  <Card data-reveal className="flex flex-col gap-1 border-leaf/30 bg-leaf-50">
    <p className="kicker text-leaf-dark">Next up · {whenLabel(next.inDays, next.program)}</p>
    <p className="user-text font-display text-[24px] font-semibold leading-tight text-ink">{next.program.title}</p>
    <p className="text-[14px] text-ink-soft">{timeRange(next.program)}{next.program.location ? ` · ${next.program.location}` : ''}</p>
  </Card>
)

const ErrorNote = ({ children }) => (
  <p role="alert" className="mb-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-[14px] font-semibold text-red-700">{children}</p>
)

/** The standing weekly timetable. Everyone reads it; admins add, edit and remove programs. */
const WeeklySchedulePage = () => {
  const { user } = useAuth()
  const canEdit = user?.role === 'admin'
  const sched = useWeeklySchedule()
  const [editing, setEditing] = useState(null) // null = closed, {} = new, {id, ...} = editing
  const [form, setForm] = useState(BLANK)

  const openNew = () => { sched.clearError(); setForm(BLANK); setEditing({}) }
  const openEdit = (p) => { sched.clearError(); setForm({ ...BLANK, ...p }); setEditing(p) }
  const close = () => setEditing(null)
  const submit = async (e) => { e.preventDefault(); if (await sched.save(form, editing?.id)) close() }
  const remove = async (p) => { if (window.confirm(`Remove "${p.title}" from the weekly schedule?`)) await sched.remove(p.id) }

  const next = nextUp(sched.programs)
  const addButton = <Button onClick={openNew}><Plus size={18} aria-hidden="true" /> Add program</Button>

  return (
    <Page width="max-w-5xl" className="pb-10" revealKey={sched.loading}>
      <PageHeader kicker="Weekly rhythm" title="Weekly schedule" description="What happens every week at FOLK. Come to one, and bring a friend." actions={canEdit && addButton} />

      {sched.error && <ErrorNote>Could not load the schedule. Refresh the page to try again.</ErrorNote>}
      {sched.actionError && editing === null && <ErrorNote>{sched.actionError}</ErrorNote>}

      {sched.loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : sched.programs.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="The weekly schedule is not set yet"
          description={canEdit ? 'Add your recurring programs, like the Sunday feast, and members will see them here.' : 'Check back soon. The team is putting the weekly timetable together.'}
          action={canEdit && addButton}
        />
      ) : (
        <div className="space-y-8">
          {next && <NextUp next={next} />}
          <div data-reveal><ScheduleBoard programs={sched.programs} canEdit={canEdit} onEdit={openEdit} onDelete={remove} /></div>
        </div>
      )}

      <ProgramFormModal
        open={editing !== null}
        editing={!!editing?.id}
        form={form}
        onChange={(k, v) => setForm((f) => ({ ...f, [k]: v }))}
        onSubmit={submit}
        onClose={close}
        saving={sched.saving}
        error={sched.actionError}
      />
    </Page>
  )
}

export default WeeklySchedulePage
