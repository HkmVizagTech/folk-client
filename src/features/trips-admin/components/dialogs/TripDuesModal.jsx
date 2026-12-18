import MemberLink from '../../../member-profile/MemberLink'
import React, { useEffect, useState } from 'react'
import { MessageCircle, Phone } from 'lucide-react'
import { callApi } from '../../../../lib/api'
import Modal from '../../../../components/ui/Modal'
import Button from '../../../../components/ui/Button'
import Badge from '../../../../components/ui/Badge'
import { formatINR } from '../../lib/format'

const STATE = { paid: ['success', 'Paid in full'], part: ['warning', 'Part paid'], unpaid: ['danger', 'Not paid'] }
const Tile = ({ label, value, tone = '' }) => (
  <div className={`rounded-2xl p-3 ${tone || 'bg-paper-dark'}`}>
    <p className="font-display text-[20px] font-semibold leading-none text-ink">{value}</p>
    <p className="mt-1 text-[12px] text-ink-muted">{label}</p>
  </div>
)
const digits = (p) => String(p || '').replace(/\D/g, '')

/**
 * Who is coming on a yatra and how much each person has paid and still owes. An admin sees everyone; a devotee only
 * the members they guide (the server decides, this just shows it).
 */
const TripDuesModal = ({ trip, onClose }) => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!trip) return undefined
    let live = true
    setData(null); setError('')
    callApi('getTripDues', { tripId: trip.id }).then((r) => { if (live) setData(r) }).catch((e) => { if (live) setError(e.message || 'Could not load the payments') })
    return () => { live = false }
  }, [trip])

  const reload = () => callApi('getTripDues', { tripId: trip.id }).then(setData).catch(() => {})
  const changeTier = async (row, tier) => {
    if (tier === row.tierId) return
    try { await callApi('setTripTier', { registrationId: row.registrationId, tier }); await reload() } catch (e) { setError(e.message || 'Could not change the category') }
  }

  const s = data?.summary
  return (
    <Modal open={!!trip} onClose={onClose} size="lg" title={trip ? `Payments: ${trip.title || 'Yatra'}` : 'Payments'}
      description={data ? (data.scope === 'all' ? 'Everyone registered for this yatra.' : 'The members you guide.') : undefined}
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
      {!error && !data && <p className="text-[14px] text-ink-muted">Loading…</p>}
      {data && (
        <div className="grid gap-5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Tile label="Coming" value={s.registrations} />
            <Tile label="Paid in full" value={s.paidInFull} tone="bg-leaf-50" />
            <Tile label="Part paid" value={s.partPaid} tone="bg-amber-50" />
            <Tile label="Not paid" value={s.notPaid} tone="bg-red-50" />
            <Tile label="Collected" value={formatINR(s.collected)} />
            <Tile label="Still to collect" value={formatINR(s.outstanding)} tone="bg-saffron-50" />
          </div>
          {data.trip.advanceAmount > 0 && <p className="text-[13px] text-ink-muted">{data.trip.priceTiers?.length > 1 ? `Fees: ${data.trip.priceTiers.map((t) => `${t.label} ${formatINR(t.price)}`).join(', ')}.` : `Fee ${formatINR(data.trip.price)} per seat.`} Reserve a seat with {formatINR(data.trip.advanceAmount)}, balance later{data.trip.balanceDueDate ? ` (by ${data.trip.balanceDueDate})` : ''}.</p>}
          {data.rows.length === 0 ? (
            <p className="text-[14px] text-ink-muted">{data.scope === 'all' ? 'Nobody has registered yet.' : 'None of the members you guide have registered for this yatra.'}</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {data.rows.map((r) => {
                const [tone, label] = STATE[r.state]
                const d = digits(r.phone)
                return (
                  <li key={r.registrationId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-ink">
                        {r.userId ? <MemberLink memberId={r.userId} className="hover:text-saffron-dark hover:underline">{r.name}</MemberLink> : r.name}
                        <span className="ml-1.5 font-normal text-ink-muted">· {r.seats} seat{r.seats > 1 ? 's' : ''}{r.tier && data.trip.priceTiers?.length > 1 ? ` · ${r.tier}` : ''}</span>
                      </p>
                      {d.length >= 10 && <p className="text-[13px] font-medium text-ink">{d.slice(-10)}</p>}
                      <p className="text-[13px] text-ink-muted">Paid {formatINR(r.paid)} of {formatINR(r.total)}{r.guideName && data.scope === 'all' ? ` · Devotee: ${r.guideName}` : ''}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={tone} size="sm">{label}</Badge>
                      {data.scope === 'all' && data.trip.priceTiers?.length > 1 && (
                        <select aria-label={`Category for ${r.name}`} value={r.tierId} onChange={(e) => changeTier(r, e.target.value)} className="h-10 max-w-[150px] rounded-full border border-line bg-white px-3 text-[13px] text-ink">
                          {data.trip.priceTiers.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                        </select>
                      )}
                      {r.due > 0 && <span className="whitespace-nowrap text-[15px] font-semibold text-saffron-dark">{formatINR(r.due)} due</span>}
                      {r.due > 0 && d.length >= 10 && (
                        <>
                          <a href={`tel:${r.phone}`} aria-label={`Call ${r.name}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper-dark text-ink"><Phone size={16} /></a>
                          <a href={`https://wa.me/${d.length === 10 ? `91${d}` : d}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.name}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper-dark text-ink"><MessageCircle size={16} /></a>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </Modal>
  )
}

export default TripDuesModal
