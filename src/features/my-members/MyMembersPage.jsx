import React, { useEffect, useState } from 'react'
import { Page, PageHeader } from '../../components/common'
import { Select, Tabs } from '../../components/ui'
import { useMyMembers } from './hooks/useMyMembers'
import { useFollowUpLog } from './hooks/useFollowUpLog'
import { useClaimMember } from './hooks/useClaimMember'
import MemberStats from './components/MemberStats'
import BirthdayStrip from './components/BirthdayStrip'
import MemberList from './components/MemberList'
import UnassignedList from './components/UnassignedList'
import FollowUpModal from './components/FollowUpModal'
import HistoryModal from './components/HistoryModal'

const MyMembersPage = () => {
  const followUp = useFollowUpLog()
  const data = useMyMembers(followUp.pending)
  const { settle } = followUp
  const claim = useClaimMember(data.guideId, data.staff)
  useEffect(() => settle(data.members), [settle, data.members])

  const [view, setView] = useState('attention')
  const [historyFor, setHistoryFor] = useState(null)
  const shown = view === 'attention' ? data.attention : data.rows
  const waiting = data.unassigned.filter((m) => !claim.taken.has(m.id))
  const ownMembers = data.guideId === data.me?.uid

  return (
    <Page width="max-w-7xl" className="pb-10" revealKey={data.loading}>
      <PageHeader
        kicker="Care"
        title="My members"
        description={`${ownMembers ? 'People you guide.' : `Members guided by ${data.guideName || 'this guide'}.`} Call or message anyone who has gone quiet.`}
        actions={data.isAdmin && (
          <Select aria-label="Guide" className="min-w-[14rem]" value={data.guideId} onChange={(e) => data.setGuideId(e.target.value)}>
            {data.staff.map((s) => <option key={s.id} value={s.id}>{s.id === data.me?.uid ? 'Me' : s.displayName}</option>)}
          </Select>
        )}
      />

      <MemberStats rows={data.rows} attention={data.attention} birthdays={data.birthdays} programCount={data.programCount} />
      <BirthdayStrip birthdays={data.birthdays} />

      <div data-reveal className="mb-5">
        <Tabs value={view} onValueChange={setView}>
          <Tabs.List aria-label="Member view">
            <Tabs.Trigger value="attention">Call today ({data.attention.length})</Tabs.Trigger>
            <Tabs.Trigger value="all">All members ({data.rows.length})</Tabs.Trigger>
            <Tabs.Trigger value="unassigned">Needs a guide ({waiting.length})</Tabs.Trigger>
          </Tabs.List>
        </Tabs>
      </div>

      {claim.notice && <p role="status" className="mb-4 rounded-2xl bg-leaf-50 p-4 text-[14px] font-semibold text-leaf-dark">{claim.notice}</p>}
      {claim.error && <p role="alert" className="mb-4 rounded-2xl border border-red-100 bg-red-50 p-4 text-[14px] font-semibold text-red-700">{claim.error}</p>}
      {view === 'unassigned'
        ? <UnassignedList members={waiting} loading={data.loading} busy={claim.busy} onClaim={claim.claim} canClaim={!!data.guideId || data.isAdmin} isAdmin={data.isAdmin} staff={data.staff} me={data.me} defaultGuide={data.guideId} />
        : <MemberList rows={data.rows} shown={shown} loading={data.loading} view={view} onLog={followUp.open} onHistory={setHistoryFor} />}

      <FollowUpModal
        member={followUp.logFor}
        form={followUp.form}
        error={followUp.error}
        busy={followUp.busy}
        today={data.today}
        onChange={followUp.update}
        onSubmit={followUp.save}
        onClose={followUp.close}
      />
      <HistoryModal member={historyFor} onClose={() => setHistoryFor(null)} />
    </Page>
  )
}

export default MyMembersPage
