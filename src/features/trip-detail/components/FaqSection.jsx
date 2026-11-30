import { Plus, HelpCircle } from 'lucide-react'
import DetailSection from './DetailSection'

/** Native <details>: accessible and keyboard-friendly with no state to manage. */
const FaqSection = ({ items }) => (
  <DetailSection id="faq" icon={HelpCircle} kicker="Good to know" title="Questions, answered">
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold tracking-tight text-ink marker:hidden [&::-webkit-details-marker]:hidden">
            <span className="user-text min-w-0">{item.q}</span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-navy transition-transform duration-200 group-open:rotate-45"><Plus size={16} aria-hidden="true" /></span>
          </summary>
          <p className="user-text max-w-2xl pb-5 text-[15.5px] leading-relaxed text-ink-muted">{item.a}</p>
        </details>
      ))}
    </div>
  </DetailSection>
)

export default FaqSection
