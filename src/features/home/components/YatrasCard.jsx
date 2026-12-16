import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Compass } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Badge, Button, Skeleton } from '../../../components/ui'
import { plural } from '../lib/format'
import Panel from './Panel'

const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`

/** My yatras, each with what is paid and what is still due, so a balance is never a surprise. */
const YatrasCard = ({ trips, loading, onBrowse }) => {
  const [dues, setDues] = useState(null)
  useEffect(() => {
    let live = true
    callApi('getMyTripDues').then((r) => { if (live) setDues(r) }).catch(() => { if (live) setDues({ items: [], totalDue: 0 }) })
    return () => { live = false }
  }, [])
  const byId = new Map((dues?.items || []).map((x) => [x.registrationId, x]))

  return (
    <Panel title="My yatras" action="Browse yatras" onAction={onBrowse} className="lg:col-span-3" hover={false}>
      {loading ? <Skeleton className="h-14" /> : trips.length ? (
        <>
          {dues?.totalDue > 0 && (
            <p className="mb-3 rounded-2xl bg-saffron-50 px-4 py-3 text-[14px] font-semibold text-saffron-dark">You have {inr(dues.totalDue)} still to pay for your yatras.</p>
          )}
          <ul className="divide-y divide-line">
            {trips.slice(0, 4).map((t) => {
              const confirmed = String(t.status || '').toLowerCase() === 'confirmed'
              const l = byId.get(t.id)
              return (
                <li key={t.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-50 text-navy"><Compass size={18} aria-hidden="true" /></span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{t.tripTitle || 'Yatra'}</span>
                      {l && <span className="block text-[13px] text-ink-muted">Paid {inr(l.paid)} of {inr(l.total)}</span>}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-wrap items-center gap-2 pl-[52px] sm:pl-0">
                    <Badge tone={confirmed ? 'success' : 'neutral'}>{plural(t.seats || 1, 'seat')} · {t.status || 'pending'}</Badge>
                    {l && (l.due > 0
                      ? <Link href={`/trip/${encodeURIComponent(l.tripSlug || t.tripSlug || '')}`} className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full bg-saffron px-4 text-[14px] font-semibold text-ink">{inr(l.due)} due · Pay</Link>
                      : <Badge tone="success">Paid in full</Badge>)}
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-ink-muted">Vrindavan, Tirupati, Jagannath Puri… travel to the holy dhamas with the FOLK crew.</p>
          <Button variant="outline" onClick={onBrowse}><Compass size={17} aria-hidden="true" /> Explore yatras</Button>
        </div>
      )}
    </Panel>
  )
}

export default YatrasCard
