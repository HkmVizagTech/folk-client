import { Check, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import DetailSection from './DetailSection'

const Panel = ({ title, icon: Icon, itemIcon: ItemIcon, tone, items, empty }) => (
  <div className={`min-w-0 rounded-3xl p-6 sm:p-7 ${tone.bg}`}>
    <h3 className={`mb-5 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.14em] ${tone.heading}`}>
      <Icon size={17} className="shrink-0" aria-hidden="true" /> {title}
    </h3>
    {items.length === 0 ? (
      <p className="text-[15px] italic text-ink-muted">{empty}</p>
    ) : (
      <ul className="space-y-3.5">
        {items.map((item, i) => (
          <li key={i} className="flex min-w-0 items-start gap-3 text-[15.5px] font-medium leading-relaxed text-ink">
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white ${tone.item}`}><ItemIcon size={14} aria-hidden="true" /></span>
            <span className="user-text min-w-0">{item}</span>
          </li>
        ))}
      </ul>
    )}
  </div>
)

const InclusionsSection = ({ inclusions, exclusions }) => (
  <DetailSection id="included" icon={Info} kicker="The fine print" title="What's included">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Panel title="Included" icon={CheckCircle2} itemIcon={Check} tone={{ bg: 'bg-sage', heading: 'text-emerald-800', item: 'text-emerald-700' }} items={inclusions} empty="Details shared on confirmation." />
      <Panel title="Not included" icon={XCircle} itemIcon={X} tone={{ bg: 'bg-blush', heading: 'text-red-800', item: 'text-red-600' }} items={exclusions} empty="Nothing listed." />
    </div>
  </DetailSection>
)

export default InclusionsSection
