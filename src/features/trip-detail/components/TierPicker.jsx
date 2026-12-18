import { cn } from '../../../lib/utils'
import { inr } from '../../trips/lib/format'

/** Which fee applies: shown only when the yatra prices by category (for example Student / Working professional). */
const TierPicker = ({ tiers, value, onChange }) => {
  if (!tiers || tiers.length < 2) return null
  return (
    <div>
      <p className="mb-1.5 text-[14px] font-semibold text-ink">I am a</p>
      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
        {tiers.map((t) => (
          <button
            key={t.id} type="button" onClick={() => onChange(t.id)} aria-pressed={value === t.id}
            className={cn('min-h-[56px] rounded-2xl border px-4 text-left transition-colors', value === t.id ? 'border-saffron bg-saffron-50' : 'border-line bg-paper hover:bg-paper-dark')}
          >
            <span className="block whitespace-nowrap text-[13px] text-ink-muted">{t.label}</span>
            <span className="block whitespace-nowrap text-[17px] font-semibold text-ink">{inr(t.price)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default TierPicker
