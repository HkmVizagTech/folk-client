import React from 'react'
import { PartyPopper, Users } from 'lucide-react'
import { Pagination, Skeleton } from '../../../components/ui'
import { usePagination } from '../../../hooks/usePagination'
import { EmptyState } from '../../../components/common'
import MemberCard from './MemberCard'

const MemberList = ({ rows, shown, loading, view, onLog, onHistory }) => {
  const pager = usePagination(shown, { pageSize: 10, resetKey: `${view}:${shown.length}:${shown[0]?.id}` })
  if (loading) return <div className="grid gap-4 lg:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}</div>
  if (shown.length === 0) {
    return rows.length === 0
      ? <EmptyState icon={Users} title="No members assigned yet" description="An admin assigns members to you from the Members page." />
      : <EmptyState icon={PartyPopper} title="Everyone is doing well" description="Nobody needs a follow-up right now." />
  }
  return (
    <>
      <ul ref={pager.anchorRef} data-reveal className="grid scroll-mt-24 gap-4 lg:grid-cols-2">
        {pager.pageItems.map((m) => (
          <li key={m.id}><MemberCard member={m} showReasons={view === 'attention'} onLog={() => onLog(m)} onHistory={() => onHistory(m)} /></li>
        ))}
      </ul>
      <Pagination pager={pager} label="members" sizes={[10, 20, 50]} className="mt-5" />
    </>
  )
}

export default MemberList
