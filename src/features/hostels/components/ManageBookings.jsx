import React from 'react'
import { Home, Inbox, Phone, UserRound } from 'lucide-react'
import { EmptyState } from '../../../components/common'
import { Button, Card, Skeleton } from '../../../components/ui'
import { useReveal } from '../../../hooks/useReveal'
import { daysLabel, guestLabel, normalize } from '../lib/hostels'
import StatusBadge from './StatusBadge'

const ManageBookings = ({ bookings, loading, onStatus }) => {
  const ref = useReveal({ selector: '[data-card]', y: 12, stagger: 0.04, deps: [loading, bookings.length] })
  if (loading) return <div className="grid gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
  if (bookings.length === 0) return <EmptyState icon={Inbox} title="No bookings yet" className="py-10" />
  return (
    <div ref={ref} className="grid gap-3">
      {bookings.map((b) => (
        <Card key={b.id} data-card padded={false} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-[16px] font-semibold text-ink">{b.listingName}</h4>
              <StatusBadge status={b.status} />
            </div>
            <p className="mt-1 text-[13px] text-ink-muted">
              {b.userName || 'FOLK member'} &middot; {b.checkIn} &rarr; {b.checkOut} ({daysLabel(b)}) &middot; {guestLabel(b.guestCount)}{b.residencyName ? ` · ${b.residencyName}` : ''}
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              <li className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-[12.5px] font-medium text-ink-soft"><Home size={13} aria-hidden="true" />{b.homeResidencyName ? `Lives at ${b.homeResidencyName}` : 'No residency yet'}</li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-3 py-1 text-[12.5px] font-medium text-ink-soft"><UserRound size={13} aria-hidden="true" />{b.guideName ? `Guide: ${b.guideName}` : 'No guide assigned'}</li>
              {b.userPhone && <li><a href={`tel:${String(b.userPhone).replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-[12.5px] font-medium text-ink-soft"><Phone size={13} aria-hidden="true" />{b.userPhone}</a></li>}
            </ul>
            {b.notes && <p className="mt-1 text-[13px] italic text-ink-soft">&quot;{b.notes}&quot;</p>}
          </div>
          {normalize(b.status) === 'pending' && (
            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
              <Button size="sm" onClick={() => onStatus(b, 'approved')}>Approve</Button>
              <Button size="sm" variant="secondary" onClick={() => onStatus(b, 'rejected')}>Reject</Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}

export default ManageBookings
