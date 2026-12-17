import React, { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, MessageCircle, Phone, Wallet } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Badge, Button, Skeleton } from '../../../components/ui'
import { Alert, PanelCard } from '../../staff-common/components'
import StatusBadge from '../../rent/components/StatusBadge'
import { dayLabel, inr, monthLabel, reminderText, telHref, waHref } from '../../rent/lib/format'
import StayPlanModal from './StayPlanModal'
import RentPaymentModal from './RentPaymentModal'

const thisMonth = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7)
const shift = (ym, d) => { const [y, m] = ym.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + d, 1)); return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}` }

const Tile = ({ label, value, tone }) => (
  <div className={`rounded-2xl p-4 ${tone}`}><p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{label}</p><p className="mt-1 text-[20px] font-semibold text-ink">{value}</p></div>
)

/** Join requests and the monthly rent of one residency. For the admin and the guides who run it. */
const RentPanel = ({ residencyId }) => {
  const [month, setMonth] = useState(thisMonth())
  const [data, setData] = useState(null)
  const [reqs, setReqs] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [plan, setPlan] = useState(null)       // { userId, name, stay?, requestId? }
  const [pay, setPay] = useState(null)         // { stay, bill }
  const [modalError, setModalError] = useState('')

  const load = useCallback(async () => {
    try {
      const [rent, rq] = await Promise.all([callApi('getResidencyRent', { residencyId, month }), callApi('listJoinRequests', { residencyId })])
      setData(rent); setReqs(rq.items); setError('')
    } catch (e) { setError(e.message || 'Could not load rent') }
  }, [residencyId, month])
  useEffect(() => { load() }, [load])

  const run = async (fn, payload, done) => {
    setBusy(true); setModalError('')
    try { await callApi(fn, payload); await load(); done?.(); return true } catch (e) { setModalError(e.message || 'That did not work. Please try again.'); return false } finally { setBusy(false) }
  }
  const savePlan = (f) => {
    const body = { monthlyRent: f.monthlyRent, dueDay: f.dueDay, deposit: f.deposit || 0, depositPaid: f.depositPaid }
    return plan.stay
      ? run('updateStay', { stayId: plan.stay.id, ...body }, () => setPlan(null))
      : run('startStay', { userId: plan.userId, residencyId, startDate: f.startDate, ...body }, () => setPlan(null))
  }
  const savePayment = (f) => run('recordRentPayment', { billId: pay.bill.id, amount: f.amount, mode: f.mode, date: f.date, note: f.note }, () => setPay(null))
  const endStay = (stay) => { if (window.confirm(`End ${stay.name}'s stay? No more bills are made. Past bills are kept.`)) run('endStay', { stayId: stay.id }) }
  const undoPayment = (bill) => { if (window.confirm(`Remove the last payment recorded for ${monthLabel(bill.month)}?`)) run('removeLastRentPayment', { billId: bill.id }) }
  const open = (reqs || []).filter((r) => r.status === 'new' || r.status === 'contacted')

  return (
    <PanelCard title="Join requests & rent" icon={Wallet}>
      {error && <Alert className="mb-3" onDismiss={() => setError('')}>{error}</Alert>}
      {!data ? <Skeleton className="h-32 rounded-2xl" /> : (
        <div className="space-y-6">
          {open.length === 0 && (
            <section>
              <h3 className="mb-2 text-[14px] font-semibold text-ink">Waiting to join (0)</h3>
              <p className="rounded-2xl bg-sand p-4 text-[14px] text-ink-muted">No join requests yet. FOLK members ask from Stay &amp; rent, and you will also get a notification.</p>
            </section>
          )}
          {open.length > 0 && (
            <section>
              <h3 className="mb-2 text-[14px] font-semibold text-ink">Waiting to join ({open.length})</h3>
              <ul className="space-y-2">
                {open.map((r) => (
                  <li key={r.id} className="rounded-2xl bg-sand p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="user-text font-semibold text-ink">{r.name} {r.type === 'switch' && <Badge tone="warning" size="sm">Switching</Badge>} {r.status === 'contacted' && <Badge tone="success" size="sm">Called</Badge>}</p>
                        <p className="text-[13px] text-ink-soft">{r.phone}{r.guideName ? ` · guide ${r.guideName}` : ' · no guide yet'}</p>
                        {r.type === 'switch' && <p className="mt-1 text-[13px] font-semibold text-ink">Moving from {r.fromResidencyName || 'another residency'}{r.fromOwed > 0 ? ` · ${inr(r.fromOwed)} still unpaid there` : ''}</p>}
                        {r.note && <p className="user-text mt-1 text-[13px] text-ink-muted">“{r.note}”</p>}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {telHref(r.phone) && <a href={telHref(r.phone)} onClick={() => r.status === 'new' && run('updateJoinRequest', { id: r.id, status: 'contacted' })} className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 text-[14px] font-semibold text-white"><Phone size={15} aria-hidden="true" /> Call</a>}
                      {waHref(r.phone) && <a href={waHref(r.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-[14px] font-semibold text-ink"><MessageCircle size={15} aria-hidden="true" /> WhatsApp</a>}
                      <Button size="sm" onClick={() => { setModalError(''); setPlan({ userId: r.userId, name: r.name }) }}>{r.type === 'switch' ? 'Approve & move' : 'Approve & set rent'}</Button>
                      <Button size="sm" variant="ghost" onClick={() => run('updateJoinRequest', { id: r.id, status: 'declined' })}>Decline</Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-ink">Rent · {monthLabel(data.month)}</h3>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" aria-label="Earlier month" onClick={() => setMonth(shift(month, -1))}><ChevronLeft size={18} /></Button>
                <Button size="icon" variant="ghost" aria-label="Later month" disabled={month >= thisMonth()} onClick={() => setMonth(shift(month, 1))}><ChevronRight size={18} /></Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Tile label="Residents" value={data.totals.residents} tone="bg-navy-100" />
              <Tile label="Billed" value={inr(data.totals.billed)} tone="bg-sand" />
              <Tile label="Collected" value={inr(data.totals.collected)} tone="bg-sage" />
              <Tile label="Pending" value={inr(data.totals.pending)} tone={data.totals.overdue ? 'bg-blush' : 'bg-saffron-100'} />
            </div>

            {data.rows.length === 0 && data.unplanned.length === 0 && <p className="mt-4 text-[14px] text-ink-muted">No residents with rent yet. When someone asks to join, approve them here and set the rent.</p>}
            <ul className="mt-4 divide-y divide-line">
              {data.rows.map(({ stay, bill, owed, overdueMonths }) => (
                <li key={stay.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="user-text font-semibold text-ink">{stay.name}</p>
                      <p className="text-[13px] text-ink-muted">{inr(stay.monthlyRent)} a month · due day {stay.dueDay}{overdueMonths > 0 ? ` · ${overdueMonths} ${overdueMonths === 1 ? 'month' : 'months'} overdue` : ''}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {bill ? <StatusBadge status={bill.status} /> : <Badge size="sm">No bill</Badge>}
                      {bill && bill.status !== 'paid' && <span className="text-[12px] text-ink-muted">{inr(bill.balance)} left</span>}
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {bill && bill.balance > 0 && <Button size="sm" onClick={() => { setModalError(''); setPay({ stay, bill }) }}>Record payment</Button>}
                    {bill && bill.balance > 0 && waHref(stay.phone, reminderText(stay.name, bill, stay.residencyName)) && (
                      <a href={waHref(stay.phone, reminderText(stay.name, bill, stay.residencyName))} target="_blank" rel="noopener noreferrer" onClick={() => callApi('markReminded', { billId: bill.id }).catch(() => {})} className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full bg-sage px-4 text-[13px] font-semibold text-ink"><MessageCircle size={14} aria-hidden="true" /> Remind</a>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => { setModalError(''); setPlan({ userId: stay.userId, name: stay.name, stay }) }}>Rent plan</Button>
                    {bill && bill.payments.length > 0 && <Button size="sm" variant="ghost" onClick={() => undoPayment(bill)}>Undo last payment</Button>}
                    <Button size="sm" variant="ghost" onClick={() => endStay(stay)}>End stay</Button>
                  </div>
                  {owed > (bill ? bill.balance : 0) && <p className="mt-1.5 text-[13px] font-semibold text-red-700">{inr(owed)} owed in all. Use the arrows to open the month and record it.</p>}
                  {bill && bill.lastReminderAt && owed > 0 && <p className="mt-1 text-[12px] text-ink-muted">Last reminded {dayLabel(bill.lastReminderAt.slice(0, 10))}</p>}
                </li>
              ))}
            </ul>

            {data.formerOwing?.length > 0 && (
              <div className="mt-4 rounded-2xl bg-sand p-4">
                <p className="text-[14px] font-semibold text-ink">Left, still owing rent ({data.formerOwing.length})</p>
                <ul className="mt-2 space-y-1">
                  {data.formerOwing.map((f) => <li key={f.stayId} className="flex items-center justify-between gap-3 text-[14px] text-ink"><span className="user-text min-w-0 truncate">{f.name}</span><span className="shrink-0 font-semibold">{inr(f.owed)}</span></li>)}
                </ul>
              </div>
            )}

            {data.unplanned.length > 0 && (
              <div className="mt-4 rounded-2xl bg-blush p-4">
                <p className="text-[14px] font-semibold text-ink">Living here, no rent set ({data.unplanned.length})</p>
                <ul className="mt-2 space-y-2">
                  {data.unplanned.map((u) => (
                    <li key={u.id} className="flex items-center justify-between gap-3"><span className="user-text min-w-0 truncate text-[14px] text-ink">{u.name}</span><Button size="sm" onClick={() => { setModalError(''); setPlan({ userId: u.id, name: u.name }) }}>Set rent</Button></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}
      <StayPlanModal target={plan} defaultRent={data?.defaultRent} busy={busy} error={modalError} onClose={() => setPlan(null)} onSave={savePlan} />
      <RentPaymentModal target={pay} busy={busy} error={modalError} onClose={() => setPay(null)} onSave={savePayment} />
    </PanelCard>
  )
}

export default RentPanel
