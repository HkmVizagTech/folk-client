import { Map as MapIcon } from 'lucide-react'
import DetailSection from './DetailSection'

/** Day-by-day timeline: a maroon day marker on a dashed spine. */
const ItinerarySection = ({ itinerary }) => (
  <DetailSection id="itinerary" icon={MapIcon} kicker="Day by day" title="The itinerary">
    <ol className="relative space-y-6">
      <span className="absolute bottom-4 left-[27px] top-4 border-l-2 border-dashed border-saffron/40" aria-hidden="true" />
      {itinerary.map((item, i) => (
        <li key={i} className="relative flex min-w-0 gap-5">
          <span className="relative z-10 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full bg-navy text-white">
            <span className="text-[9px] font-semibold uppercase leading-none tracking-[0.14em] text-white/70">Day</span>
            <span className="mt-0.5 max-w-full truncate px-1 text-[20px] font-semibold leading-none">{item.day ?? i + 1}</span>
          </span>
          <div className="min-w-0 max-w-full flex-1 rounded-2xl bg-sand/70 p-5">
            <h3 className="user-text text-[18px] font-semibold leading-snug tracking-tight text-ink">{item.title || `Day ${item.day ?? i + 1}`}</h3>
            {item.details && <p className="user-text mt-2 whitespace-pre-line text-[15px] leading-[1.75] text-ink-muted">{item.details}</p>}
          </div>
        </li>
      ))}
    </ol>
  </DetailSection>
)

export default ItinerarySection
