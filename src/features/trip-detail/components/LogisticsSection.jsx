import { CalendarRange, MapPin } from 'lucide-react'
import { formatLong } from '../../trips/lib/format'
import DetailSection from './DetailSection'

const Tile = ({ icon: Icon, label, children }) => (
  <div className="min-w-0 rounded-3xl bg-sand p-6">
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy"><Icon size={19} aria-hidden="true" /></span>
    <p className="mt-4 text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-muted">{label}</p>
    <p className="user-text mt-1.5 text-[17px] font-semibold leading-snug text-ink">{children}</p>
  </div>
)

const LogisticsSection = ({ trip }) => (
  <DetailSection id="logistics" icon={MapPin} kicker="Logistics" title="Where we meet">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Tile icon={MapPin} label="Meeting point">{trip.meetingPoint || 'Shared with confirmed travellers.'}</Tile>
      <Tile icon={CalendarRange} label="Departure & return">{formatLong(trip.startDate)} &rarr; {formatLong(trip.endDate)}</Tile>
    </div>
  </DetailSection>
)

export default LogisticsSection
