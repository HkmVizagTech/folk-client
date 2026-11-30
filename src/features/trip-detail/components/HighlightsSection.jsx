import { Check, Sparkles } from 'lucide-react'
import DetailSection from './DetailSection'

const TONES = ['bg-sage', 'bg-blush', 'bg-sand']

const HighlightsSection = ({ highlights }) => (
  <DetailSection id="highlights" icon={Sparkles} kicker="Highlights" title="What makes this special">
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {highlights.map((h, i) => (
        <li key={i} className={`flex min-w-0 items-center gap-4 rounded-2xl p-5 ${TONES[i % TONES.length]}`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-navy"><Check size={18} aria-hidden="true" /></span>
          <p className="user-text min-w-0 text-[16px] font-semibold leading-snug text-ink">{h}</p>
        </li>
      ))}
    </ul>
  </DetailSection>
)

export default HighlightsSection
