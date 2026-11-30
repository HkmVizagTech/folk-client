import React from 'react'
import { CalendarPlus, Share2 } from 'lucide-react'
import { buildIcs, googleCalendarUrl, whatsappShareUrl } from '../lib/events'

const btn = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[13px] font-semibold text-ink-soft transition-colors hover:border-navy/30 hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy'

const downloadIcs = (event) => {
  const body = buildIcs(event)
  if (!body) return
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${(event.title || 'event').replace(/[^\w]+/g, '-').toLowerCase()}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Add-to-calendar and WhatsApp share, shown only when the event has a real date. */
const EventActions = ({ event, compact = false, className = '' }) => {
  const google = googleCalendarUrl(event)
  if (!google) return null
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      <a href={google} target="_blank" rel="noopener noreferrer" className={btn}>
        <CalendarPlus size={15} aria-hidden="true" /> {compact ? 'Google' : 'Google Calendar'}
      </a>
      <button type="button" onClick={() => downloadIcs(event)} className={btn}>
        <CalendarPlus size={15} aria-hidden="true" /> {compact ? 'Apple' : 'Apple / Outlook'}
      </button>
      <a href={whatsappShareUrl(event)} target="_blank" rel="noopener noreferrer" className={btn}>
        <Share2 size={15} aria-hidden="true" /> Share
      </a>
    </div>
  )
}

export default EventActions
