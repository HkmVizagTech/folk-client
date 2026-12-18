import { useMemo, useState } from 'react'
import { Page } from '../../components/common'
import PublicTopBar from '../trips/components/PublicTopBar'
import YatraStyles from '../trips/components/YatraStyles'
import { inr, waNumber } from '../trips/lib/format'
import { fromPrice, hasTiers } from '../trips/lib/tiers'
import { useTripDetailData } from './hooks/useTripDetailData'
import { useBookingForm } from './hooks/useBookingForm'
import { useBookingActions } from './hooks/useBookingActions'
import { useLightbox } from './hooks/useLightbox'
import { buildWhatsappHref, getTripContent, hasNoContent, pickOtherTrips } from './lib/content'
import { buildFaq } from './lib/faq'
import { bookLabel } from './lib/pricing'
import { getEditions } from './lib/editions'
import { reservationOf } from '../trips/lib/ledger'
import { getBlockedReason, isLive } from './lib/registration'
import DetailSkeleton from './components/DetailSkeleton'
import TripNotFound from './components/TripNotFound'
import TripHero from './components/TripHero'
import NoticeBanner from './components/NoticeBanner'
import BookingRail from './components/BookingRail'
import BookingModal from './components/BookingModal'
import MobileBookBar from './components/MobileBookBar'
import TopBookBar from './components/TopBookBar'
import QuickBookButton from './components/QuickBookButton'
import QuickPhoneLogin from './components/QuickPhoneLogin'
import ComingSoon from './components/ComingSoon'
import AboutSection from './components/AboutSection'
import PlacesSection from './components/PlacesSection'
import HighlightsSection from './components/HighlightsSection'
import ItinerarySection from './components/ItinerarySection'
import InclusionsSection from './components/InclusionsSection'
import GallerySection from './components/GallerySection'
import EditionsSection from './components/EditionsSection'
import LogisticsSection from './components/LogisticsSection'
import FaqSection from './components/FaqSection'
import ContactBand from './components/ContactBand'
import OtherTrips from './components/OtherTrips'
import Lightbox from './components/Lightbox'
import SectionNav from './components/SectionNav'

// In-app the shell adds p-4 sm:p-6 md:p-10: cancel exactly that so the hero runs full-bleed.
const BLEED = 'w-auto min-[1500px]:w-auto -mx-4 -mt-4 sm:-mx-6 sm:-mt-6 md:-mx-10 md:-mt-10'

/** Container: owns data, booking state and handlers; every section below is presentational. */
const TripDetailPage = ({ slug, openTrip, setActiveTab, onLoginClick, isPublicView = false }) => {
  const [cancelledId, setCancelledId] = useState(null)
  const data = useTripDetailData(slug, cancelledId)
  const { user, trip, myRegistration } = data

  const [modalOpen, setModalOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [notice, setNotice] = useState(null) // { tone, text }

  const booking = useBookingForm({ trip, user, seatsLeft: data.seatsLeft, modalOpen })
  const actions = useBookingActions({
    trip, slug, user, form: booking.form, pricing: booking.pricing, modes: booking.modes,
    seatsLeft: data.seatsLeft, myRegistration, modalOpen, closeModal: () => setModalOpen(false), setNotice, setCancelledId,
  })

  const content = useMemo(() => (trip ? getTripContent(trip) : null), [trip])
  // One photo set drives the hero collage, the gallery and the viewer: cover, gallery, then stop photos.
  const photos = useMemo(() => {
    if (!trip || !content) return []
    const seen = new Set()
    return [trip.coverImage, ...content.gallery, ...content.locations.map((l) => l.image)]
      .filter((u) => typeof u === 'string' && u && !seen.has(u) && seen.add(u))
      .slice(0, 12)
  }, [trip, content])
  const history = useMemo(() => getEditions(data.allTrips, trip, data.isStaff), [data.allTrips, trip, data.isStaff])
  const lightbox = useLightbox(photos.length)
  const openUrl = (url) => lightbox.open(Math.max(0, photos.indexOf(url)))

  // Set once the trip has loaded; the shell reads it for the public header.
  let topAction = null
  const shell = (children) => (isPublicView
    ? <div className="min-h-screen bg-paper"><PublicTopBar onLoginClick={onLoginClick} action={topAction} />{children}</div>
    : children)
  const goBack = () => setActiveTab?.('trips')

  if (data.tripLoading && !trip) {
    return shell(
      <div className={isPublicView ? '' : BLEED}>
        <span className="sr-only" role="status">Loading yatra…</span>
        <DetailSkeleton />
      </div>,
    )
  }
  if (!trip) return shell(<TripNotFound onBack={goBack} />)

  const { pricing, modes } = booking
  const status = (trip.status || 'upcoming').toLowerCase()
  const blockedReason = getBlockedReason(trip, data.seatsLeft)
  const registrationClosed = trip.registrationOpen === false && status !== 'completed' && status !== 'cancelled'
  const waHref = buildWhatsappHref(waNumber(trip.contactPhone), trip.title)
  const otherTrips = pickOtherTrips(data.allTrips, trip, data.isStaff)
  const startBooking = () => (user ? setModalOpen(true) : setLoginOpen(true))
  const showMobileBar = isPublicView && !blockedReason && !isLive(myRegistration)
  const payBalance = Number(data.myLedger?.balance) || 0
  const goToPayment = () => {
    const el = document.getElementById('my-booking')
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -140 })
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const canBookNow = !blockedReason && !isLive(myRegistration)
  const bookText = user ? bookLabel(modes, 'Book & pay') : 'Reserve a seat'
  topAction = isPublicView && canBookNow ? <QuickBookButton label={bookText} onBook={startBooking} className="h-10 px-4 sm:h-11 sm:px-5" /> : null

  const summaryProps = {
    trip, payment: data.myPayment, isPaid: data.isPaid, isCashRegistration: data.isCashRegistration,
    isCashCollected: data.isCashCollected, isSettled: data.isSettled, onlineAvailable: modes.onlineAvailable,
    price: pricing.price, blockedReason, ledger: data.myLedger, reservation: reservationOf(trip, myRegistration), cashAvailable: modes.cashAvailable,
    payingExisting: actions.payingExisting, onPayExisting: (full, amount) => actions.payExisting(full === true, amount),
    onBookMore: () => setModalOpen(true),
    cancelling: actions.cancelling, onCancel: actions.cancelRegistration,
  }

  const navItems = [
    trip.description && { id: 'about', label: 'About' },
    content.locations.length > 0 && { id: 'places', label: 'Places' },
    content.itinerary.length > 0 && { id: 'itinerary', label: 'Itinerary' },
    (content.inclusions.length > 0 || content.exclusions.length > 0) && { id: 'included', label: 'Included' },
    content.gallery.length > 0 && { id: 'gallery', label: 'Photos' },
    history.editions.length > 1 && { id: 'editions', label: 'Past editions' },
    { id: 'faq', label: 'FAQ' },
  ].filter(Boolean)

  const page = (
    <Page width="max-w-none" className={isPublicView ? '' : BLEED} revealKey={trip.id}>
      <YatraStyles />
      {!isPublicView && canBookNow && <TopBookBar title={trip.title} priceLabel={pricing.price > 0 ? `${hasTiers(trip) ? 'From ' : ''}${inr(fromPrice(trip) || pricing.price)} per person` : 'By seva'} label={bookText} onBook={startBooking} />}
      {!isPublicView && isLive(myRegistration) && payBalance > 0 && modes.onlineAvailable && !blockedReason && (
        <TopBookBar title={trip.title} priceLabel={`Balance ${inr(payBalance)} · paid ${inr(data.myLedger.paid)}`} label={`Pay ${inr(payBalance)}`} onBook={goToPayment} spin={false} />
      )}
      <TripHero
        trip={trip} status={status} pricing={pricing} placeCount={content.locations.length}
        registrationClosed={registrationClosed} photos={photos.slice(0, 5)} photoCount={photos.length} onOpenPhoto={lightbox.open}
        onBack={goBack}
      />

      <div className="bg-white">
        <div className="mx-auto max-w-[1680px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 2xl:px-12">
          <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

          <div className="user-text-box grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-10">
            <aside data-reveal className="min-w-0 lg:order-2">
              <div className={isPublicView ? 'lg:sticky lg:top-24' : 'lg:sticky lg:top-36'}>
                <BookingRail
                  trip={trip} pricing={pricing} modes={modes} capacity={data.capacity} seatsTaken={data.seatsTaken} seatsLeft={data.seatsLeft}
                  user={user} registration={myRegistration} blockedReason={blockedReason}
                  onBook={startBooking} summaryProps={summaryProps} waHref={waHref}
                  nextEdition={history.next} onOpenEdition={openTrip}
                />
              </div>
            </aside>

            <div className="min-w-0 space-y-10 sm:space-y-14 lg:order-1 lg:col-span-2">
              <SectionNav items={navItems} topClass={isPublicView ? 'top-[70px]' : 'top-[113px] sm:top-[121px]'} />
              {hasNoContent(trip, content) && <ComingSoon />}
              {trip.description && <AboutSection description={trip.description} />}
              <PlacesSection locations={content.locations} tripTitle={trip.title} />
              {content.highlights.length > 0 && <HighlightsSection highlights={content.highlights} />}
              {content.itinerary.length > 0 && <ItinerarySection itinerary={content.itinerary} />}
              {(content.inclusions.length > 0 || content.exclusions.length > 0) && (
                <InclusionsSection inclusions={content.inclusions} exclusions={content.exclusions} />
              )}
              {content.gallery.length > 0 && <GallerySection trip={trip} images={content.gallery} onOpen={(i) => openUrl(content.gallery[i])} />}
              <EditionsSection trip={trip} history={history} onOpen={openTrip} />
              {(trip.meetingPoint || trip.startDate) && <LogisticsSection trip={trip} />}
              <FaqSection items={buildFaq(trip, { pricing, modes })} />
              <ContactBand contactPhone={trip.contactPhone} waHref={waHref} />
              <OtherTrips trips={otherTrips} onOpen={openTrip} />
            </div>
          </div>
        </div>
      </div>

      {showMobileBar && <MobileBookBar user={user} pricing={pricing} modes={modes} onBook={startBooking} />}

      {user && (
        <BookingModal
          open={modalOpen} onClose={() => setModalOpen(false)} trip={trip}
          form={booking.form} onField={booking.setField} onAdjustSeats={booking.adjustSeats} seatsLeft={data.seatsLeft}
          pricing={pricing} modes={modes} razorpayReady={booking.razorpayReady}
          payMethod={booking.payMethod} onPayMethod={booking.setPayMethod}
          submitting={actions.submitting} formError={actions.formError} onSubmit={actions.register}
        />
      )}
      <Lightbox images={photos} index={lightbox.index} title={trip.title} onClose={lightbox.close} onStep={lightbox.step} />
    </Page>
  )

  return shell(
    <>
      {page}
      <QuickPhoneLogin open={loginOpen} onClose={() => setLoginOpen(false)} onSignedIn={() => setModalOpen(true)} tripTitle={trip.title} />
    </>,
  )
}

export default TripDetailPage
