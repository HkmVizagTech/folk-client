import React, { useState } from 'react'
import { CalendarHeart, Users } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Badge, Button, Modal } from '../../../components/ui'
import { Alert, PanelCard } from '../../staff-common/components'
import { classWhen } from '../lib/format'

/**
 * Events made for this residency. The residency's QR marks them next to the weekly class, as their own attendance, so
 * the people who run the residency see how many scanned in and who.
 */
const EventsPanel = ({ events, canManage, tz }) => {
  const [open, setOpen] = useState(null)       // { event, attendees } | { event, loading } | null
  const [error, setError] = useState('')

  if (!events || events.length === 0) return null

  const show = async (event) => {
    setError(''); setOpen({ event, loading: true })
    try {
      const r = await callApi('getEventAttendance', { eventId: event.id })
      setOpen({ event, attendees: r.attendees })
    } catch (e) { setError(e.message || 'Could not load who attended'); setOpen(null) }
  }

  return (
    <PanelCard icon={CalendarHeart} tone="maroon" title="Events" description="Scanning the residency QR marks an event next to the weekly class.">
      {error && <Alert className="mb-3" onDismiss={() => setError('')}>{error}</Alert>}
      <ul className="divide-y divide-line/70">
        {events.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold text-ink">{e.title}</p>
              <p className="text-[13px] text-ink-muted">{classWhen(e, tz)}{e.location ? ` · ${e.location}` : ''}</p>
            </div>
            {e.open ? <Badge tone="success" size="sm" dot>Taking attendance</Badge> : e.past ? <Badge tone="neutral" size="sm">Done</Badge> : <Badge tone="warning" size="sm">Upcoming</Badge>}
            {canManage && (
              <Button size="sm" variant="soft" onClick={() => show(e)}><Users size={15} aria-hidden="true" /> {e.attended ?? 0} attended</Button>
            )}
          </li>
        ))}
      </ul>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.event?.title || 'Event'} description={open?.attendees ? `${open.attendees.length} attended` : undefined} size="md">
        {open?.loading ? <p className="text-[14px] text-ink-muted">Loading…</p> : open?.attendees?.length === 0 ? <p className="text-[14px] text-ink-muted">No one has scanned in yet.</p> : (
          <ul className="divide-y divide-line/70">
            {(open?.attendees || []).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-[15px] text-ink">
                <span className="truncate">{a.name}</span>
                {a.isVisitor && <span className="text-[12px] font-semibold text-saffron-dark">Visitor</span>}
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </PanelCard>
  )
}

export default EventsPanel
