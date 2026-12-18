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
            <div className="mb-4 rounded-3xl border border-saffron/40 bg-saffron-50 p-4">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-saffron-dark">Pending payment</p>
              <p className="mt-0.5 text-[28px] font-semibold leading-tight text-ink">{inr(dues.totalDue)}</p>
              <ul className="mt-3 space-y-3">
                {dues.items.filter((x) => x.due > 0).map((x) => (
                  <li key={x.registrationId} className="rounded-2xl bg-white p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-[14px] font-semibold text-ink">{x.title}</span>
                      <span className="shrink-0 whitespace-nowrap text-[14px] font-semibold text-saffron-dark">{inr(x.due)} due</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10" role="img" aria-label={`${Math.round((x.paid / (x.total || 1)) * 100)}% paid`}>
                      <div className="h-full rounded-full bg-saffron" style={{ width: `${Math.min(100, Math.round((x.paid / (x.total || 1)) * 100))}%` }} />
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-ink-muted">Paid {inr(x.paid)} of {inr(x.total)}{x.balanceDueDate ? ` · pay by ${x.balanceDueDate}` : ''}</p>
                    {x.onlineEnabled && (
                      <Link href={`/trip/${encodeURIComponent(x.tripSlug || '')}`} className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-full bg-saffron px-4 text-[14px] font-semibold text-ink">Pay now</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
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
