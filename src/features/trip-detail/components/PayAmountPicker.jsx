import { useState } from 'react'
import { CreditCard } from 'lucide-react'
import { Button } from '../../../components/ui'
import { cn } from '../../../lib/utils'
import { inr } from '../../trips/lib/format'

/**
 * Pay online: the member picks the reservation, the whole balance, or any amount in between.
 * The server re-checks the amount, so this only guides.
 */
const PayAmountPicker = ({ paid, balance, reservation, busy, onPay }) => {
  const first = paid < reservation
  const min = first ? reservation - paid : Math.min(balance, reservation)
  const [mode, setMode] = useState('min')
  const [text, setText] = useState('')
  const custom = Number(text)
  const customOk = Number.isInteger(custom) && custom >= min && custom <= balance
  const chips = [
    ...(min < balance ? [{ id: 'min', label: first ? 'Reserve' : 'Minimum', amount: min }] : []),
    { id: 'full', label: 'Full balance', amount: balance },
    ...(min < balance ? [{ id: 'other', label: 'Other amount' }] : []),
  ]
  const active = chips.some((c) => c.id === mode) ? mode : 'full'
  const amount = active === 'min' ? min : active === 'full' ? balance : custom
  const canPay = active !== 'other' || customOk
  const error = active === 'other' && text !== '' && !customOk
    ? (custom > balance ? `You owe ${inr(balance)} at most.` : `Enter ${inr(min)} to ${inr(balance)}.`) : ''

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
      <p className="text-[14px] font-semibold text-ink">How much would you like to pay?</p>
      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-3">
        {chips.map((c) => (
          <button
            key={c.id} type="button" onClick={() => setMode(c.id)} aria-pressed={active === c.id}
            className={cn('min-h-[52px] rounded-2xl border px-3 text-left transition-colors', active === c.id ? 'border-saffron bg-saffron-50' : 'border-line bg-paper hover:bg-paper-dark')}
          >
            <span className="block whitespace-nowrap text-[12px] text-ink-muted">{c.label}</span>
            <span className="block whitespace-nowrap text-[15px] font-semibold text-ink">{c.amount ? inr(c.amount) : 'Your choice'}</span>
          </button>
        ))}
      </div>
      {active === 'other' && (
        <div>
          <label htmlFor="pay-other" className="mb-1 block text-[13px] text-ink-muted">Amount in rupees ({inr(min)} to {inr(balance)})</label>
          <div className={cn('flex items-center rounded-2xl border bg-white px-4', error ? 'border-red-300' : 'border-line')}>
            <span className="text-[16px] font-semibold text-ink-muted">₹</span>
            <input
              id="pay-other" inputMode="numeric" autoComplete="off" value={text} placeholder={String(Math.min(balance, Math.max(min, 2000)))}
              onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 7))}
              className="h-12 w-full bg-transparent pl-2 text-[16px] font-semibold text-ink outline-none"
            />
          </div>
          {error && <p className="mt-1 text-[13px] text-red-600">{error}</p>}
        </div>
      )}
      {amount > 0 && amount < balance && <p className="text-[13px] text-ink-muted">After this you will still owe {inr(balance - amount)}. Pay it any time before departure.</p>}
      <Button size="lg" className="w-full" onClick={() => onPay(amount, active === 'full')} loading={busy} disabled={!canPay || busy}>
        {!busy && <CreditCard size={17} />}
        {busy ? 'Opening payment…' : canPay ? `Pay ${inr(amount)} online` : 'Enter an amount'}
      </Button>
    </div>
  )
}

export default PayAmountPicker
