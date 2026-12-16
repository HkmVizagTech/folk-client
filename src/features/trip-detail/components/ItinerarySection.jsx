import { Map as MapIcon } from 'lucide-react'
import DetailSection from './DetailSection'

const TONES = ['bg-saffron-100', 'bg-blush', 'bg-sage', 'bg-marigold-light/55']

/** Day-by-day: one rounded pastel card per day with a white day badge. */
const ItinerarySection = ({ itinerary }) => (
  <DetailSection id="itinerary" icon={MapIcon} kicker="Day by day" title="The itinerary">
    <ol className="space-y-3 sm:space-y-4">
      {itinerary.map((item, i) => (
        <li key={i} className={`flex min-w-0 gap-4 rounded-3xl p-4 sm:gap-5 sm:p-6 ${TONES[i % TONES.length]}`}>
          <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-navy">
            <span className="text-[9px] font-bold uppercase leading-none tracking-[0.14em] text-ink-muted">Day</span>
            <span className="mt-0.5 max-w-full truncate px-1 text-[22px] font-semibold leading-none">{item.day ?? i + 1}</span>
          </span>
          <div className="min-w-0 max-w-full flex-1">
            <h3 className="user-text text-[18px] font-semibold leading-snug tracking-tight text-ink">{item.title || `Day ${item.day ?? i + 1}`}</h3>
            {item.details && <p className="user-text mt-2 whitespace-pre-line text-[15px] leading-[1.75] text-ink/70">{item.details}</p>}
          </div>
        </li>
      ))}
    </ol>
  </DetailSection>
)

export default ItinerarySection
