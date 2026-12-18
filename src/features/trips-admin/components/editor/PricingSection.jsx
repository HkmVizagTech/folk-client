import React from 'react'
import { Banknote, CreditCard, Plus, Trash2 } from 'lucide-react'
import { Field, Input, Select } from '../../../../components/ui/Field'
import Switch from '../../../../components/ui/Switch'
import { TRIP_STATUSES } from '../../lib/constants'
import { capitalize } from '../../lib/format'
import Alert from '../Alert'
import { FieldGroup, InfoNote } from '../FormBits'
import RailToggle from './RailToggle'
import { useEditor } from './EditorContext'

const NumberInput = ({ value, onChange, placeholder }) => (
  <Input type="number" min={0} step="1" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
)

const PricingSection = () => {
  const { form, setField, errors, showErrors } = useEditor()
  const err = (k) => (showErrors ? errors[k] : '')
  const tiers = form.priceTiers || []
  const setTier = (i, k, v) => setField('priceTiers', tiers.map((t, j) => (j === i ? { ...t, [k]: v } : t)))
  const noRails = !form.onlinePaymentEnabled && !form.cashPaymentEnabled

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Start date" error={err('startDate')}>
          <Input type="date" value={form.startDate} onChange={(e) => setField('startDate', e.target.value)} />
        </Field>
        <Field label="End date" error={err('endDate')}>
          <Input type="date" value={form.endDate} min={form.startDate || undefined} onChange={(e) => setField('endDate', e.target.value)} />
        </Field>
      </div>

      <Field label="Duration label" hint="Shown on the card">
        <Input value={form.durationLabel} onChange={(e) => setField('durationLabel', e.target.value)} placeholder="6 Days / 5 Nights" />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Price (₹ per person)" error={err('price')} hint={tiers.length > 1 ? 'Set from the lowest category below' : undefined}>
          <NumberInput value={tiers.length > 1 ? Math.min(...tiers.map((t) => Number(t.price) || 0)) : form.price} onChange={(v) => setField('price', v)} placeholder="7500" />
        </Field>
        <Field label="Actual cost (₹)" hint="Shown struck through">
          <NumberInput value={form.originalPrice} onChange={(v) => setField('originalPrice', v)} placeholder="1300" />
        </Field>
        <Field label="Reservation amount (₹ per person)" hint="Pay this to hold a seat, e.g. 500 or 1000. The rest is paid later, online or in cash. 0 = full payment only." error={err('advanceAmount')}>
          <NumberInput value={form.advanceAmount} onChange={(v) => setField('advanceAmount', v)} placeholder="1000" />
        </Field>
        <Field label="Balance due by" hint="Shown to travellers who have only reserved. Optional.">
          <Input type="date" value={form.balanceDueDate} onChange={(e) => setField('balanceDueDate', e.target.value)} />
        </Field>
        <Field label="Capacity (seats)" error={err('capacity')}>
          <NumberInput value={form.capacity} onChange={(v) => setField('capacity', v)} placeholder="45" />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(e) => setField('status', e.target.value)}>
            {TRIP_STATUSES.map((s) => <option key={s} value={s}>{capitalize(s)}</option>)}
          </Select>
        </Field>
      </div>

      <FieldGroup label="Price categories (optional)">
        <div className="space-y-3">
          <p className="text-[13px] text-ink-muted">Charge different fees to different people, for example Student and Working professional. Members pick their category when they book; you can change it later. The reservation amount is the same for all.</p>
          {tiers.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_120px_44px] items-center gap-2">
              <Input value={t.label} onChange={(e) => setTier(i, 'label', e.target.value)} placeholder="Student" aria-label="Category name" />
              <NumberInput value={t.price} onChange={(v) => setTier(i, 'price', v)} placeholder="6500" />
              <button type="button" aria-label="Remove category" onClick={() => setField('priceTiers', tiers.filter((_, j) => j !== i))} className="flex h-11 w-11 items-center justify-center rounded-full bg-paper-dark text-ink-muted hover:text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
          {err('priceTiers') && <p role="alert" className="text-[13px] text-red-600">{err('priceTiers')}</p>}
          <button type="button" onClick={() => setField('priceTiers', [...tiers, { id: '', label: '', price: '' }])} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink hover:bg-paper-dark"><Plus size={16} /> Add a category</button>
        </div>
      </FieldGroup>

      <FieldGroup label="Registrations">
        <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-line bg-white px-4">
          <span className="text-[15px] font-semibold text-ink">{form.registrationOpen ? 'Open' : 'Closed'}</span>
          <Switch
            checked={form.registrationOpen}
            onCheckedChange={(v) => setField('registrationOpen', v)}
            aria-label={form.registrationOpen ? 'Close registrations' : 'Open registrations'}
          />
        </div>
      </FieldGroup>

      <FieldGroup label="How devotees pay" hint="At least one, normally">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RailToggle
            on={form.onlinePaymentEnabled}
            onToggle={() => setField('onlinePaymentEnabled', !form.onlinePaymentEnabled)}
            icon={CreditCard}
            title="Online payment"
            onCopy="Devotees pay by UPI, card or netbanking through Razorpay. The seat is marked paid automatically once the payment is verified."
            offCopy="The Razorpay checkout is hidden. Devotees cannot pay online for this trip."
          />
          <RailToggle
            on={form.cashPaymentEnabled}
            onToggle={() => setField('cashPaymentEnabled', !form.cashPaymentEnabled)}
            icon={Banknote}
            title="Cash at the office"
            onCopy="Devotees may choose to pay cash at the temple office. A staff member records the money in Registrations once it is handed over."
            offCopy="Cash is not offered. Devotees will not see a pay-at-office option."
          />
        </div>
        {noRails && (
          form.registrationOpen ? (
            <Alert tone="warning" title="Both payment methods are off while registrations are open" className="mt-3">
              Devotees can still book a seat, but the app cannot collect any money for it — every registration will arrive as{' '}
              <strong>Unpaid</strong> and has to be settled offline. That suits a free or invitation-only yatra; if it was not
              deliberate, switch one of the two back on.
            </Alert>
          ) : (
            <Alert tone="muted" className="mt-3">
              Both payment methods are off. Registrations are closed too, so nothing is broken — turn one on before you open
              registrations if you intend to collect money through the app.
            </Alert>
          )
        )}
      </FieldGroup>

      <InfoNote>
        A trip only appears to devotees once its status is <strong className="text-saffron-dark">upcoming</strong> (or later);{' '}
        <strong className="text-saffron-dark">draft</strong> keeps it staff-only. Registrations can be closed independently of
        the status — useful once the bus fills up.
      </InfoNote>
    </>
  )
}

export default PricingSection
