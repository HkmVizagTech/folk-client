import React from 'react'
import { Select } from '../../../components/ui'
import { Toolbar } from '../../staff-common/components'

/** Search, plus (for an admin) a filter by the FOLK guide a member is assigned to. */
const DevoteeToolbar = ({ search, onSearch, guide, onGuide, guides, shown, total }) => (
  <Toolbar data-reveal className="mb-6">
    <Toolbar.Search value={search} onChange={onSearch} placeholder="Search by name or phone" />
    <Toolbar.Group className="flex-nowrap">
      {guides && (
        <Select aria-label="Filter by guide" value={guide} onChange={(e) => onGuide(e.target.value)} className="min-w-[10rem] sm:w-52">
          <option value="All">All guides</option>
          <option value="none">Not assigned</option>
          {guides.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </Select>
      )}
      <span className="hidden whitespace-nowrap text-[13px] text-ink-muted lg:inline">{shown} of {total}</span>
    </Toolbar.Group>
  </Toolbar>
)

export default DevoteeToolbar
