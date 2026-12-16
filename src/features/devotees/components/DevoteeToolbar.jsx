import React from 'react'
import { Select } from '../../../components/ui'
import { Toolbar } from '../../staff-common/components'

/** Search, plus (for an admin) one filter: by role (admin, devotee, FOLK member) or by the guide a member is assigned to. */
const DevoteeToolbar = ({ search, onSearch, guide, onGuide, guides, shown, total }) => (
  <Toolbar data-reveal className="mb-6">
    <Toolbar.Search value={search} onChange={onSearch} placeholder="Search by name or phone" />
    <Toolbar.Group className="flex-nowrap">
      {guides && (
        <Select aria-label="Filter people" value={guide} onChange={(e) => onGuide(e.target.value)} className="min-w-[10rem] sm:w-60">
          <option value="All">Everyone</option>
          <optgroup label="By role">
            <option value="role:admin">Admin</option>
            <option value="role:folks_head">Devotee (guide)</option>
            <option value="role:devotee">FOLK member</option>
          </optgroup>
          <optgroup label="By guide">
            <option value="none">Members without a guide</option>
            {guides.map((g) => <option key={g.id} value={g.id}>Guided by {g.name}</option>)}
          </optgroup>
        </Select>
      )}
      <span className="hidden whitespace-nowrap text-[13px] text-ink-muted lg:inline">{shown} of {total}</span>
    </Toolbar.Group>
  </Toolbar>
)

export default DevoteeToolbar
