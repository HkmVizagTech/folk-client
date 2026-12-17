import React from 'react'
import { BedDouble, CalendarDays, Landmark, MessageCircle, Phone, ShieldCheck, Wallet } from 'lucide-react'
import { Card } from '../../../components/ui'
import StatusBadge from './StatusBadge'
import { dayLabel, dueWords, inr, monthLabel, telHref, waHref } from '../lib/format'

const Tile = ({ icon: Icon, label, value, tone }) => (
  <div className={`rounded-3xl p-5 ${tone}`}>
    <Icon size={20} className="text-ink-soft" aria-hidden="true" />
    <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{label}</p>
    <p className="mt-1 text-[18px] font-semibold leading-tight text-ink">{value}</p>
  </div>
)

const mode = { cash: 'Cash', upi: 'UPI', bank: 'Bank', online: 'Online' }

/** A resident's rent: what is due now, the contact to pay, and every month so far. */
const RentDashboard = ({ rent }) => {
  const { stay, bills, next, totalDue, contact } = rent
  const late = next && next.status === 'overdue'
  const guidePhone = contact.guidePhone || contact.phone
  return (
    <div className="space-y-6">
      <section className={`rounded-[2rem] p-6 sm:p-8 ${totalDue <= 0 ? 'bg-sage' : late ? 'bg-blush' : 'bg-saffron-100'}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-muted">{totalDue <= 0 ? 'Rent' : bills.filter((b) => b.status !== 'paid').length > 1 ? 'Rent due' : next ? `Rent for ${monthLabel(next.month)}` : 'Rent'}</p>
          {next && <StatusBadge status={next.status} />}
        </div>
        {totalDue <= 0 ? (
          <>
            <p className="mt-3 flex items-center gap-2 text-[26px] font-semibold text-ink"><ShieldCheck size={26} aria-hidden="true" /> All paid up</p>
            <p className="mt-1 text-[15px] text-ink-soft">Nothing is due. Thank you! Next bill is made on the 1st.</p>
          </>
        ) : (
          <>
            <p className="mt-3 text-[clamp(2rem,8vw,2.8rem)] font-semibold leading-none tracking-tight text-ink">{inr(totalDue)}</p>
            <p className="mt-2 text-[15px] text-ink-soft">
              {next && <>Due on <strong>{dayLabel(next.dueDate)}</strong> · {dueWords(next)}</>}
              {bills.filter((b) => b.status === 'overdue').length > 1 && ` · ${bills.filter((b) => b.status === 'overdue').length} months overdue`}
            </p>
            <p className="mt-3 text-[14px] text-ink-soft">Pay your rent to your FOLK guide (cash or UPI). They mark it here and it shows as paid.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {telHref(guidePhone) && <a href={telHref(guidePhone)} className="inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-navy px-6 text-[15px] font-semibold text-white active:scale-[0.98]"><Phone size={17} aria-hidden="true" /> Call {contact.guideName || 'your guide'}</a>}
              {waHref(guidePhone, `Hare Krishna 🙏 I have paid my rent for ${monthLabel(next?.month)}.`) && <a href={waHref(guidePhone, `Hare Krishna 🙏 I have paid my rent for ${monthLabel(next?.month)}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-[15px] font-semibold text-ink active:scale-[0.98]"><MessageCircle size={17} aria-hidden="true" /> Tell guide I paid</a>}
            </div>
          </>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile icon={Wallet} label="Monthly rent" value={inr(stay.monthlyRent)} tone="bg-sand" />
        <Tile icon={CalendarDays} label="Due every" value={`${stay.dueDay} of the month`} tone="bg-navy-100" />
        <Tile icon={Landmark} label="Residency" value={stay.residencyName} tone="bg-sage" />
        <Tile icon={BedDouble} label={stay.deposit ? 'Deposit' : 'Staying since'} value={stay.deposit ? `${inr(stay.deposit)} · ${stay.depositPaid ? 'received' : 'pending'}` : dayLabel(stay.startDate)} tone="bg-blush" />
      </div>

      <Card padded={false} className="overflow-hidden rounded-3xl">
        <h2 className="px-5 pb-2 pt-5 font-display text-[18px] font-semibold text-ink sm:px-6">Rent history</h2>
        <ul className="divide-y divide-line">
          {bills.map((b) => (
            <li key={b.id} className="px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{monthLabel(b.month)}</p>
                  <p className="text-[13px] text-ink-muted">{inr(b.amount)} · due {dayLabel(b.dueDate)}{b.residencyName && b.residencyName !== stay.residencyName ? ` · ${b.residencyName}` : ''}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusBadge status={b.status} />
                  {b.status !== 'paid' && b.paid > 0 && <span className="text-[12px] text-ink-muted">{inr(b.balance)} left</span>}
                </div>
              </div>
              {b.payments.length > 0 && (
                <ul className="mt-2 space-y-0.5 text-[13px] text-ink-soft">
                  {b.payments.map((p, i) => <li key={`${b.id}-${i}`}>{inr(p.amount)} paid on {dayLabel(p.date)} · {mode[p.mode] || p.mode}{p.note ? ` · ${p.note}` : ''}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

export default RentDashboard
