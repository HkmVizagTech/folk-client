import React, { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Page, PageHeader, Section } from '../../components/common'
import { Badge, Button } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { callApi } from '../../lib/api'
import { residencyIdsOf } from '../../lib/access/modules'
import { useHostelListings } from './hooks/useHostelListings'
import { useHostelBookings } from './hooks/useHostelBookings'
import { useHostelDialogs } from './hooks/useHostelDialogs'
import ListingGrid from './components/ListingGrid'
import MyBookings from './components/MyBookings'
import ManageBookings from './components/ManageBookings'
import BookingModal from './components/BookingModal'
import ListingDetailModal from './components/ListingDetailModal'
import ListingModal from './components/ListingModal'

const STAFF_ROLES = ['admin', 'folks_head']

const HostelsPage = () => {
  const { user } = useAuth()
  const isStaff = STAFF_ROLES.includes(user?.role)
  const isAdmin = user?.role === 'admin'
  const myIds = useMemo(() => residencyIdsOf(user), [user])
  const [residencies, setResidencies] = useState([])
  useEffect(() => {
    if (!isStaff) return undefined
    let live = true
    callApi(isAdmin ? 'listResidencies' : 'listMyResidencies').then((r) => { if (live && Array.isArray(r)) setResidencies(r) }).catch(() => {})
    return () => { live = false }
  }, [isStaff, isAdmin])
  const all = useHostelListings(isStaff)
  // A devotee works with the hostels of the residencies they run; an admin and members see them all.
  const listings = useMemo(() => (isStaff && !isAdmin ? { ...all, listings: all.listings.filter((l) => l.residencyId && myIds.includes(l.residencyId)) } : all), [all, isStaff, isAdmin, myIds])
  const bookings = useHostelBookings(user, isStaff)
  const dialogs = useHostelDialogs({ onBook: bookings.create, onSaveListing: listings.save })

  const [detailId, setDetailId] = useState(null)
  const detail = listings.listings.find((l) => l.id === detailId) || null

  const staff = isStaff ? { onEdit: dialogs.listing.openEdit, onToggle: listings.toggleActive } : undefined

  return (
    <Page revealKey={listings.loading}>
      <PageHeader
        kicker="Youth residency"
        title="Hostel stay"
        description="Rooms and beds for youth members. Look around and ask for a place."
        actions={isStaff && <Button onClick={dialogs.listing.openCreate}><Plus size={18} aria-hidden="true" /> New listing</Button>}
      />

      <Section title="Available stays">
        <ListingGrid listings={listings.listings} loading={listings.loading} canBook={!!user} onBook={dialogs.booking.open} onOpen={(l) => setDetailId(l.id)} staff={staff} />
      </Section>

      <Section title="Your bookings">
        <MyBookings bookings={bookings.mine} onCancel={bookings.cancel} />
      </Section>

      {isStaff && (
        <Section
          title="Manage bookings"
          action={bookings.pending.length > 0 && <Badge tone="saffron" className="bg-saffron text-ink">{bookings.pending.length} pending</Badge>}
        >
          <ManageBookings bookings={bookings.bookings} loading={bookings.loading} onStatus={bookings.setStatus} />
        </Section>
      )}

      <ListingDetailModal listing={detail} bookings={bookings.bookings} isStaff={isStaff} canBook={!!user} onBook={dialogs.booking.open} onClose={() => setDetailId(null)} />
      <BookingModal dialog={dialogs.booking} submitting={dialogs.submitting} />
      <ListingModal dialog={dialogs.listing} submitting={dialogs.submitting} residencies={residencies} />
    </Page>
  )
}

export default HostelsPage
