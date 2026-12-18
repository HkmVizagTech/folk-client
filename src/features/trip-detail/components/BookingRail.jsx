import { formatDateRange } from '../../trips/lib/format'
import BookingPanel from './BookingPanel'
import BookingCta from './BookingCta'
import { isLive } from '../lib/registration'

/** Right-hand booking rail (first on mobile): price, facts, seat meter and the action area. */
const BookingRail = ({ trip, pricing, modes, capacity, seatsTaken, seatsLeft, user, registration, blockedReason, onBook, summaryProps, waHref, nextEdition, onOpenEdition }) => (isLive(registration) ? (
  <BookingPanel>
    <BookingPanel.Body>
      <BookingCta
        user={user} registration={registration} blockedReason={blockedReason} modes={modes} advance={pricing.advance}
        onBook={onBook} summaryProps={summaryProps} waHref={waHref}
        nextEdition={nextEdition} onOpenEdition={onOpenEdition}
      />
      <BookingPanel.Facts trip={trip} dateRange={formatDateRange(trip.startDate, trip.endDate)} seatsLeft={seatsLeft} capacity={capacity} />
    </BookingPanel.Body>
  </BookingPanel>
) : (
  <BookingPanel>
    <BookingPanel.Price pricing={pricing} modes={modes} dueDate={trip.balanceDueDate} />
    <BookingPanel.Body>
      <BookingPanel.Facts trip={trip} dateRange={formatDateRange(trip.startDate, trip.endDate)} seatsLeft={seatsLeft} capacity={capacity} />
      <BookingPanel.Capacity taken={seatsTaken} capacity={capacity} full={seatsLeft === 0} />
      <BookingCta
        user={user} registration={registration} blockedReason={blockedReason} modes={modes} advance={pricing.advance}
        onBook={onBook} summaryProps={summaryProps} waHref={waHref}
        nextEdition={nextEdition} onOpenEdition={onOpenEdition}
      />
    </BookingPanel.Body>
  </BookingPanel>
))

export default BookingRail
