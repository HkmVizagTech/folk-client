import React, { useState } from 'react'
import { HeartHandshake, MessageCircle, Phone, UserPlus } from 'lucide-react'
import { Avatar, Badge, Button, Card, Pagination, Select, Skeleton } from '../../../components/ui'
import { usePagination } from '../../../hooks/usePagination'
import { EmptyState } from '../../../components/common'
import { stageLabel } from '../../../content/journey'
import { formatDay, toDate } from '../../../lib/dates'
import { formatPhone, telUrl, whatsappUrl } from '../../../lib/phone'

const joinedText = (m) => {
  const d = toDate(m.createdAt)
  return d ? `Joined ${formatDay(d)}` : ''
}

/** One waiting member. A guide taps once to take them; an admin picks who gets them (any guide, or themselves). */
const WaitingCard = ({ m, busy, onClaim, canClaim, isAdmin, options, defaultGuide }) => {
  const [pick, setPick] = useState(defaultGuide || options[0]?.id || '')
  const target = options.find((o) => o.id === pick)
  return (
    <Card padded={false} className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar name={m.displayName} src={m.photo} />
        <div className="min-w-0 flex-1">
          <p className="user-text break-words font-display text-[17px] font-semibold leading-snug text-ink">{m.displayName}</p>
          {m.phone && <a href={telUrl(m.phone)} className="mt-1 inline-flex min-h-[28px] items-center gap-1.5 whitespace-nowrap text-[14px] font-medium text-ink-soft hover:text-saffron-dark"><Phone size={13} className="shrink-0" aria-hidden="true" />{formatPhone(m.phone)}</a>}
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
            <Badge tone="leaf" size="sm">{stageLabel(m.stage)}</Badge>
            {joinedText(m) && <span>{joinedText(m)}</span>}
          </p>
          {m.spiritualGuideName && <p className="user-text mt-1 text-[13px] text-ink-soft">Says their guide is {m.spiritualGuideName}</p>}
          {(m.college || m.course) && <p className="user-text mt-1 text-[13px] text-ink-soft">{[m.course, m.college].filter(Boolean).join(' · ')}</p>}
        </div>
      </div>
      {isAdmin && options.length > 0 && (
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold uppercase tracking-label text-ink-muted">Assign to</span>
          <Select aria-label={`Guide for ${m.displayName}`} value={pick} onChange={(e) => setPick(e.target.value)}>
            {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        </label>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Button onClick={() => onClaim(m, isAdmin ? pick : undefined)} loading={busy === m.id} disabled={!canClaim} className="min-w-0 flex-1 whitespace-nowrap">
          <UserPlus size={17} aria-hidden="true" /> {isAdmin ? `Assign to ${target?.short || 'guide'}` : 'Guide this member'}
        </Button>
        {m.phone && (
          <>
            <Button asChild variant="secondary" size="icon" className="h-11 w-11 text-emerald-700">
              <a href={whatsappUrl(m.phone, `Hare Krishna ${m.displayName.split(' ')[0]}!`)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${m.displayName}`}><MessageCircle size={18} /></a>
            </Button>
            <Button asChild variant="secondary" size="icon" className="h-11 w-11">
              <a href={telUrl(m.phone)} aria-label={`Call ${m.displayName}`}><Phone size={18} /></a>
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}

/** Members nobody guides yet, newest first. */
const UnassignedList = ({ members, loading, busy, onClaim, canClaim, isAdmin, staff = [], me, defaultGuide }) => {
  const pager = usePagination(members, { pageSize: 10, resetKey: members.length })
  const options = [
    ...(me?.uid ? [{ id: me.uid, label: 'Me (assign to myself)', short: 'me' }] : []),
    ...staff.filter((s) => s.id !== me?.uid).map((s) => ({ id: s.id, label: s.displayName || 'Guide', short: (s.displayName || 'guide').split(' ')[0] })),
  ]
  if (loading) return <div className="grid gap-4 lg:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>
  if (members.length === 0) {
    return <EmptyState icon={HeartHandshake} title="Everyone has a guide" description="New members who have not been matched yet will appear here." />
  }
  return (
    <>
      <p ref={pager.anchorRef} className="mb-4 scroll-mt-24 rounded-2xl bg-saffron-50 px-4 py-3 text-[15px] text-ink">
        <strong className="font-display text-[20px] font-semibold">{members.length}</strong>{' '}
        {members.length === 1 ? 'member is' : 'members are'} waiting for a guide
      </p>
      <ul data-reveal className="grid gap-4 lg:grid-cols-2">
        {pager.pageItems.map((m) => (
          <li key={m.id}><WaitingCard m={m} busy={busy} onClaim={onClaim} canClaim={canClaim} isAdmin={isAdmin} options={options} defaultGuide={defaultGuide} /></li>
        ))}
      </ul>
      <Pagination pager={pager} label="members" sizes={[10, 20, 50]} className="mt-5" />
    </>
  )
}

export default UnassignedList
