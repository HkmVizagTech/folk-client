import React from 'react'
import { Select, Tabs } from '../../../components/ui'
import { CATEGORIES } from '../lib/events'

/** A dropdown on phones (eight chips would fill the screen), tabs from tablet up. */
const CategoryTabs = ({ value, onChange }) => (
  <>
    <Select aria-label="Show events of type" value={value} onChange={(e) => onChange(e.target.value)} className="sm:hidden">
      {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All events' : c}</option>)}
    </Select>
    <Tabs value={value} onValueChange={onChange} className="hidden sm:block">
      <Tabs.List aria-label="Filter events by category">
        {CATEGORIES.map((c) => <Tabs.Trigger key={c} value={c}>{c}</Tabs.Trigger>)}
      </Tabs.List>
    </Tabs>
  </>
)

export default CategoryTabs
