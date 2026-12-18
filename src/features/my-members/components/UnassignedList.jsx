import React from 'react'
import { HeartHandshake, MessageCircle, Phone, UserPlus } from 'lucide-react'
import { Avatar, Badge, Button, Card, Skeleton } from '../../../components/ui'
import { EmptyState } from '../../../components/common'
import { stageLabel } from '../../../content/journey'
import { formatDay, toDate } from '../../../lib/dates'
import { telUrl, whatsappUrl } from '../../../lib/phone'

const joinedText = (m) => {
  const d = toDate(m.createdAt)
  return d ? `Joined ${formatDay(d)}` : ''
}

/** Members nobody guides yet, newest first. One tap makes the signed-in guide their guide. */
const UnassignedList = ({ members, loading, busy, onClaim, canClaim }) => {
  if (loading) return <div className="grid gap-4 lg:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>
  if (members.length === 0) {
    return <EmptyState icon={HeartHandshake} title="Everyone has a guide" description="New members who have not been matched yet will appear here." />
  }
  return (
    <ul data-reveal className="grid gap-4 lg:grid-cols-2">
      {members.map((m) => (
        <li key={m.id}>
          <Card padded={false} className="flex h-full flex-col gap-4 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Avatar name={m.displayName} src={m.photo} />
              <div className="min-w-0 flex-1">
                <p className="user-text break-words font-display text-[17px] font-semibold leading-snug text-ink">{m.displayName}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
                  <Badge tone="leaf" size="sm">{stageLabel(m.stage)}</Badge>
                  {joinedText(m) && <span>{joinedText(m)}</span>}
                </p>
                {m.spiritualGuideName && <p className="user-text mt-1 text-[13px] text-ink-soft">Says their guide is {m.spiritualGuideName}</p>}
                {(m.college || m.course) && <p className="user-text mt-1 text-[13px] text-ink-soft">{[m.course, m.college].filter(Boolean).join(' · ')}</p>}
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              <Button onClick={() => onClaim(m)} loading={busy === m.id} disabled={!canClaim} className="min-w-0 flex-1 whitespace-nowrap">
                <UserPlus size={17} aria-hidden="true" /> Guide this member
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
        </li>
      ))}
    </ul>
  )
}

export default UnassignedList
