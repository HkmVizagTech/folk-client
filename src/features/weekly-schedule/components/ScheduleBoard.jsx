import React from 'react'
import { Clock, MapPin, Pencil, Trash2, User } from 'lucide-react'
import { Badge } from '../../../components/ui'
import { byDay, istNow, timeRange } from '../lib/schedule'

const Row = ({ item, canEdit, onEdit, onDelete }) => (
  <li className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
    <div className="flex shrink-0 items-center gap-2 sm:w-44">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-navy"><Clock size={16} aria-hidden="true" /></span>
      <span className="text-[15px] font-semibold text-ink">{timeRange(item)}</span>
    </div>
    <div className="min-w-0 flex-1">
      <p className="flex flex-wrap items-center gap-2 text-[17px] font-semibold leading-snug text-ink">
        <span className="user-text">{item.title}</span>
        {item.active === false && <Badge tone="neutral" size="sm">Hidden</Badge>}
      </p>
      {item.description && <p className="user-text mt-1 text-[14px] leading-relaxed text-ink-muted">{item.description}</p>}
      {(item.location || item.host) && (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          {item.location && <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-coral" aria-hidden="true" /><span className="user-text">{item.location}</span></span>}
          {item.host && <span className="inline-flex items-center gap-1.5"><User size={14} className="text-leaf" aria-hidden="true" /><span className="user-text">{item.host}</span></span>}
        </p>
      )}
    </div>
    {canEdit && (
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => onEdit(item)} aria-label={`Edit ${item.title}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"><Pencil size={16} aria-hidden="true" /></button>
        <button type="button" onClick={() => onDelete(item)} aria-label={`Delete ${item.title}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600"><Trash2 size={16} aria-hidden="true" /></button>
      </div>
    )}
  </li>
)

/** The week as days, each with its programmes. Days with nothing on are left out. */
const ScheduleBoard = ({ programs, canEdit = false, onEdit, onDelete }) => {
  const today = istNow().day
  const days = byDay(programs, { includeHidden: canEdit }).filter((d) => d.items.length > 0)
  return (
    <div className="space-y-8">
      {days.map((d) => (
        <section key={d.id} aria-labelledby={`day-${d.id}`} className="grid gap-3 md:grid-cols-[9rem_1fr] md:gap-6">
          <h3 id={`day-${d.id}`} className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-label text-ink-muted md:block md:pt-5">
            <span className="text-[20px] normal-case tracking-tight text-ink md:block">{d.name}</span>
            {d.id === today && <Badge tone="leaf" size="sm" className="md:mt-2">Today</Badge>}
          </h3>
          <ul className="space-y-3">{d.items.map((item) => <Row key={item.id} item={item} canEdit={canEdit} onEdit={onEdit} onDelete={onDelete} />)}</ul>
        </section>
      ))}
    </div>
  )
}

export default ScheduleBoard
