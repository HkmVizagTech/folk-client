import React, { useState } from 'react'
import { ArrowLeft, Loader2, MapPin, PauseCircle, Play, Eye, EyeOff } from 'lucide-react'
import { Badge, Button } from '../../components/ui'
import { Page, PageHeader } from '../../components/common'
import { Alert } from '../staff-common/components'
import { useResidency } from './hooks/useResidency'
import StatsRow from './components/StatsRow'
import QrCard from './components/QrCard'
import UpcomingClasses from './components/UpcomingClasses'
import WeeklyRules from './components/WeeklyRules'
import RecentClasses from './components/RecentClasses'
import AwayPanel from './components/AwayPanel'
import MembersPanel from './components/MembersPanel'
import GuidesPanel from './components/GuidesPanel'
import EventsPanel from './components/EventsPanel'
import StayPanel from './components/StayPanel'
import SetupChecklist from './components/SetupChecklist'
import RuleModal from './components/RuleModal'
import ClassActionModal from './components/ClassActionModal'
import AttendanceView from './components/AttendanceView'
import RentPanel from './components/RentPanel'

/**
 * One residency: classes, attendance, the weekly rule, the QR and members. Shared by the admin (any residency) and
 * a member's own "My residency" page; `canManage` / `isAdmin` from the server decide which controls appear, and the
 * server re-checks every action.
 */
const ResidencyView = ({ residencyId, onBack, onEdit }) => {
  const r = useResidency(residencyId)
  const [rule, setRule] = useState(undefined)         // undefined = closed, null = new, object = editing
  const [action, setAction] = useState(null)          // { type, cls }
  const [attendance, setAttendance] = useState(null)
  const [addRequest, setAddRequest] = useState(0)     // bumped to open the Add members dialog from the setup guide

  if (r.loading) return <div className="flex min-h-[40vh] items-center justify-center text-navy"><Loader2 className="animate-spin" aria-label="Loading" /></div>
  if (r.error || !r.data) return <Alert>{r.error || 'Could not load this residency'}</Alert>
  const { data } = r
  const tz = data.residency.timezone

  const saveRule = async (f) => { if (await r.act('saveClassRule', { residencyId, ...f })) setRule(undefined) }
  const exportCsv = async () => {
    const f = await r.act('exportClassAttendance', { residencyId })
    if (!f || !f.csv) return
    const url = URL.createObjectURL(new Blob(['\ufeff', f.csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = f.filename; a.click()
    URL.revokeObjectURL(url)
  }
  const deleteRule = async (rl) => { if (window.confirm('Remove this weekly class? Past attendance is kept.')) r.act('deleteClassRule', { residencyId, id: rl.id }) }

  const submitAction = async (f) => {
    const { type, cls } = action
    const base = { residencyId, date: cls?.date, slot: cls?.slot }
    const calls = {
      cancel: ['cancelClass', { ...base, note: f.note }],
      restore: ['restoreClass', base],
      move: ['moveClass', { ...base, toDate: f.date, toTime: f.time, note: f.note }],
      add: ['addExtraClass', { residencyId, date: f.date, time: f.time, endTime: f.endTime || undefined, title: f.title, note: f.note }],
    }
    const [fn, payload] = calls[type]
    if (await r.act(fn, payload)) setAction(null)
  }

  const paused = !!data.residency.paused
  const classroom = data.residency.kind === 'classroom'
  const joinOpen = data.residency.joinOpen !== false // false = full: the website and Stay page hide its rent and join button
  const offByAdmin = !data.residency.active // the admin switched the whole residency off; only they can turn it back on
  const showQr = () => document.getElementById('residency-qr')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (attendance) {
    return (
      <Page width="max-w-3xl" className="pb-10">
        <AttendanceView cls={attendance} residencyId={residencyId} residencyName={data.residency.name} canManage={data.canManage} tz={tz} onClose={() => setAttendance(null)} onChanged={r.reload} />
      </Page>
    )
  }
  return (
    <Page width="max-w-6xl" className="pb-10">
      {onBack && (
        <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-navy hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> All residencies
        </button>
      )}
      <PageHeader
        kicker={classroom ? 'Class room' : onBack ? 'Residency' : 'My residency'}
        title={data.residency.name}
        description={<span className="inline-flex flex-wrap items-center gap-2">{data.residency.address && <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{data.residency.address}</span>}{paused ? <Badge tone="warning" size="sm">Attendance paused</Badge> : <Badge tone="success" size="sm" dot>Taking attendance</Badge>}{!classroom && !joinOpen && <Badge tone="danger" size="sm">Full · rent hidden</Badge>}</span>}
        actions={<>
          {data.canManage && !offByAdmin && (
            <Button variant={paused ? 'primary' : 'secondary'} loading={r.busy} onClick={() => r.act('setAttendancePaused', { residencyId, paused: !paused })}>
              {paused ? <><Play size={16} aria-hidden="true" /> Resume attendance</> : <><PauseCircle size={16} aria-hidden="true" /> Pause attendance</>}
            </Button>
          )}
          {data.canManage && !classroom && (
            <Button variant="secondary" loading={r.busy} onClick={() => r.act('setJoinOpen', { residencyId, open: !joinOpen })}>
              {joinOpen ? <><EyeOff size={16} aria-hidden="true" /> Mark as full</> : <><Eye size={16} aria-hidden="true" /> Open for joining</>}
            </Button>
          )}
          {onEdit && <Button variant="secondary" onClick={() => onEdit(data.residency)}>{classroom ? 'Edit class room' : 'Edit residency'}</Button>}
        </>}
      />
      {r.actionError && !rule && !action && <Alert className="mb-4" onDismiss={r.clearError}>{r.actionError}</Alert>}
      {paused && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <PauseCircle size={20} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-[14px] text-amber-900"><strong>Attendance is paused.</strong> Anyone scanning the QR sees &ldquo;paused&rdquo; and nobody can be marked present.{offByAdmin ? (onEdit ? ' Turn it back on in Edit residency.' : ' Ask the admin to turn it back on.') : (data.canManage ? ' Use Resume attendance when the class is ready.' : ' Ask your devotee (guide) to resume it.')}</p>
          {offByAdmin && onEdit && <Button size="sm" onClick={() => onEdit(data.residency)}>Edit residency</Button>}
        </div>
      )}

      <SetupChecklist data={data} onSetClass={() => { r.clearError(); setRule(null) }} onAddMembers={() => setAddRequest((n) => n + 1)} onShowQr={showQr} />
      <StatsRow data={data} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          <UpcomingClasses data={data} busy={r.busy} onAdd={() => { r.clearError(); setAction({ type: 'add' }) }}
            onAction={(type, cls) => { r.clearError(); setAction({ type, cls }) }} onAttendance={setAttendance} />
          <WeeklyRules data={data} busy={r.busy} onEdit={(x) => { r.clearError(); setRule(x) }} onDelete={deleteRule} />
          <RecentClasses data={data} busy={r.busy} onOpen={setAttendance} onExport={exportCsv} />
          <AwayPanel away={data.away} />
          <EventsPanel events={data.events} canManage={data.canManage} tz={tz} />
          {data.canManage && !classroom && <RentPanel residencyId={residencyId} />}
          {data.canManage && !classroom && <StayPanel residencyId={residencyId} onOpenHostel={() => { window.location.href = '/hostels' }} />}
          {data.isAdmin && <GuidesPanel residencyId={residencyId} onChanged={r.reload} />}
          <MembersPanel residencyId={residencyId} isAdmin={data.isAdmin} canManage={data.canManage} onChanged={r.reload} addRequest={addRequest} />
        </div>
        <aside id="residency-qr" className={`lg:sticky lg:top-6 ${data.canManage ? "" : "order-first lg:order-none"}`}>
          <QrCard residency={data.residency} isAdmin={data.isAdmin} canManage={data.canManage} busy={r.busy} onRotate={() => r.act('rotateResidencySlug', { residencyId })} />
        </aside>
      </div>

      <RuleModal open={rule !== undefined} rule={rule} busy={r.busy} error={r.actionError} onClose={() => setRule(undefined)} onSave={saveRule} />
      <ClassActionModal action={action?.type} cls={action?.cls} tz={tz} busy={r.busy} error={r.actionError} onClose={() => setAction(null)} onSubmit={submitAction} />
    </Page>
  )
}

export default ResidencyView
