import MemberLink from '../../member-profile/MemberLink'
import React, { useMemo } from 'react'
import { BedDouble } from 'lucide-react'
import { useFirestore } from '../../../hooks/useFirestore'
import { Badge } from '../../../components/ui'
import { PanelCard } from '../../staff-common/components'
import { daysLabel, normalize } from '../../hostels/lib/hostels'

const today = () => new Date().toLocaleDateString('en-CA')

/** The stays of one residency: its hostels, who is staying now, who is coming and requests waiting. Staff only. */
const StayPanel = ({ residencyId, onOpenHostel }) => {
  const { data: listings } = useFirestore('hostel_listings')
  const { data: bookings } = useFirestore('hostel_bookings')
  const view = useMemo(() => {
    const mine = (listings || []).filter((l) => l.residencyId === residencyId)
    const t = today()
    const rows = (bookings || []).filter((b) => b.residencyId === residencyId)
    const approved = rows.filter((b) => normalize(b.status) === 'approved')
    return {
      mine,
      now: approved.filter((b) => b.checkIn <= t && b.checkOut >= t),
      upcoming: approved.filter((b) => b.checkIn > t),
      pending: rows.filter((b) => normalize(b.status) === 'pending'),
    }
  }, [listings, bookings, residencyId])

  const Row = ({ b }) => (
    <li className="flex items-center justify-between gap-3 py-2 text-[14px]">
      <span className="min-w-0 truncate"><MemberLink memberId={b.userId} className="font-medium text-ink hover:text-saffron-dark hover:underline">{b.userName || 'Member'}</MemberLink> <span className="text-ink-muted">· {b.listingName}</span></span>
      <span className="shrink-0 text-ink-muted">{b.checkIn} → {b.checkOut} ({daysLabel(b)})</span>
    </li>
  )
  const Group = ({ title, rows }) => rows.length ? (
    <div className="mb-3 last:mb-0"><p className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-ink-soft">{title} ({rows.length})</p><ul className="divide-y divide-line/70">{rows.map((b) => <Row key={b.id} b={b} />)}</ul></div>
  ) : null

  return (
    <PanelCard icon={BedDouble} tone="maroon" title="Stay" description="Hostels of this residency and the people staying in them."
      actions={onOpenHostel && <button type="button" onClick={onOpenHostel} className="text-[13px] font-semibold text-navy hover:underline">Open hostel page</button>}>
      {view.mine.length === 0 ? (
        <p className="text-[14px] text-ink-muted">No hostel added for this residency yet.</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {view.mine.map((l) => <Badge key={l.id} tone="saffron" size="sm">{l.name}{l.capacity > 0 ? ` · ${l.capacity} beds` : ''}</Badge>)}
            <Badge tone="success" size="sm">{view.now.reduce((n, b) => n + (b.guestCount || 1), 0)} staying now</Badge>
            {view.pending.length > 0 && <Badge tone="warning" size="sm">{view.pending.length} waiting</Badge>}
          </div>
          <Group title="Staying now" rows={view.now} />
          <Group title="Coming up" rows={view.upcoming} />
          <Group title="Waiting for approval" rows={view.pending} />
          {view.now.length + view.upcoming.length + view.pending.length === 0 && <p className="text-[14px] text-ink-muted">Nobody staying right now.</p>}
        </>
      )}
    </PanelCard>
  )
}

export default StayPanel
