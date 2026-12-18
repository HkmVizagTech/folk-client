import React from 'react'
import { Search } from 'lucide-react'
import { Avatar, Badge, inputClass } from '../../../components/ui'
import { cn } from '../../../lib/utils'
import { roleLabel } from '../../../lib/access/modules'

const FILTERS = [['all', 'All'], ['members', 'Members'], ['staff', 'Team'], ['custom', 'Customised']]

const MemberList = ({ members, selectedId, onSelect, search, onSearch, filter, onFilter }) => (
  <div className="flex min-h-0 min-w-0 flex-col">
    <div className="relative">
      <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      <input
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search by name or phone"
        aria-label="Search members"
        className={cn(inputClass, 'pl-10')}
      />
    </div>
    <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter members">
      {FILTERS.map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => onFilter(key)}
          aria-pressed={filter === key}
          className={cn('min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold transition-colors', filter === key ? 'bg-navy text-white' : 'bg-paper-dark text-ink-muted hover:text-ink')}
        >
          {label}
        </button>
      ))}
    </div>
    <ul className="mt-3 -mx-2 max-h-[60vh] overflow-y-auto scrollbar-hide space-y-0.5 px-2 py-1" aria-label="Members">
      {members.length === 0 && <li className="px-3 py-8 text-center text-[14px] text-ink-muted">No members match.</li>}
      {members.map((m) => {
        const staff = m.role === 'admin' || m.role === 'folks_head'
        return (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => onSelect(m.id)}
              aria-current={selectedId === m.id ? 'true' : undefined}
              className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors', selectedId === m.id ? 'bg-saffron-50 ring-1 ring-saffron/30' : 'hover:bg-paper')}
            >
              <Avatar name={m.displayName} src={m.photo} size="md" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-ink truncate">{m.displayName}</span>
                <span className="block text-[12.5px] text-ink-muted truncate">{roleLabel(m.role)}{m.phone ? ` · ${m.phone}` : ''}</span>
              </span>
              <Badge tone={staff ? 'maroon' : m.customised ? 'saffron' : 'neutral'} size="sm">
                {staff ? 'Full' : `${m.granted.length} ${m.granted.length === 1 ? "section" : "sections"}`}
              </Badge>
            </button>
          </li>
        )
      })}
    </ul>
  </div>
)

export default MemberList
