import MemberLink from '../../member-profile/MemberLink'
import React, { useEffect, useMemo, useState } from 'react'
import { Users } from 'lucide-react'
import { Badge, Button, Modal } from '../../../components/ui'
import { daysLabel, listingImages, normalize } from '../lib/hostels'

const todayKey = () => new Date().toLocaleDateString('en-CA')
const fmt = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '')

const Stay = ({ b }) => (
  <li className="flex items-center justify-between gap-3 py-2 text-[14px]">
    <span className="min-w-0 truncate font-medium text-ink">
      {b.userId ? <MemberLink memberId={b.userId} className="hover:text-saffron-dark hover:underline">{b.userName || 'Member'}</MemberLink> : (b.userName || 'Member')}
      {b.guestCount > 1 && <span className="ml-1.5 font-normal text-ink-muted">+{b.guestCount - 1}</span>}
    </span>
    <span className="shrink-0 text-ink-muted">{fmt(b.checkIn)} – {fmt(b.checkOut)} · {daysLabel(b)}</span>
  </li>
)

const Group = ({ title, rows }) => (
  <div>
    <p className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-ink-soft">{title} ({rows.length})</p>
    {rows.length ? <ul className="divide-y divide-line/70">{rows.map((b) => <Stay key={b.id} b={b} />)}</ul> : <p className="text-[14px] text-ink-muted">Nobody.</p>}
  </div>
)

/** One hostel: all photos, details and (for admin and devotees) who is staying there. */
const ListingDetailModal = ({ listing, bookings, isStaff, canBook, onBook, onClose }) => {
  const images = listing ? listingImages(listing) : []
  const [idx, setIdx] = useState(0)
  useEffect(() => { setIdx(0) }, [listing?.id])

  const groups = useMemo(() => {
    if (!listing) return null
    const today = todayKey()
    const mine = (bookings || []).filter((b) => b.listingId === listing.id)
    const approved = mine.filter((b) => normalize(b.status) === 'approved')
    return {
      now: approved.filter((b) => b.checkIn <= today && b.checkOut >= today),
      upcoming: approved.filter((b) => b.checkIn > today).sort((a, b) => a.checkIn.localeCompare(b.checkIn)),
      pending: mine.filter((b) => normalize(b.status) === 'pending'),
    }
  }, [listing, bookings])

  if (!listing) return null
  const staying = groups.now.reduce((n, b) => n + (b.guestCount || 1), 0)
  const amenities = Array.isArray(listing.amenities) ? listing.amenities : []

  return (
    <Modal open onClose={onClose} title={listing.name} description={[listing.residencyName, listing.capacity > 0 ? `${listing.capacity} beds` : ''].filter(Boolean).join(' · ') || undefined}
      footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={!canBook} onClick={() => { onClose(); onBook(listing) }}>Book now</Button></>}>
      <div className="grid gap-5">
        {images.length > 0 && (
          <div>
            <img src={images[idx]} alt={`${listing.name} photo ${idx + 1}`} className="aspect-[16/10] w-full rounded-2xl object-cover" />
            {images.length > 1 && (
              <div className="mt-2 flex gap-2 overflow-x-auto">
                {images.map((src, i) => (
                  <button key={i} type="button" onClick={() => setIdx(i)} aria-label={`Show photo ${i + 1}`} className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl ring-2 ${i === idx ? 'ring-saffron' : 'ring-transparent'}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {listing.description && <p className="text-[15px] leading-relaxed text-ink-muted">{listing.description}</p>}
        {amenities.length > 0 && <ul className="flex flex-wrap gap-1.5">{amenities.map((a, i) => <li key={i}><Badge tone="saffron" size="sm">{a}</Badge></li>)}</ul>}

        {isStaff && (
          <section className="rounded-2xl bg-saffron-50 p-4">
            <h3 className="mb-3 flex items-center gap-2 font-display text-[17px] font-semibold text-ink">
              <Users size={18} aria-hidden="true" /> Staying here
              <Badge tone="saffron" size="sm">{staying}{listing.capacity > 0 ? ` of ${listing.capacity}` : ''} now</Badge>
            </h3>
            <div className="grid gap-4">
              <Group title="Staying now" rows={groups.now} />
              <Group title="Coming up" rows={groups.upcoming} />
              {groups.pending.length > 0 && <Group title="Waiting for approval" rows={groups.pending} />}
            </div>
          </section>
        )}
      </div>
    </Modal>
  )
}

export default ListingDetailModal
