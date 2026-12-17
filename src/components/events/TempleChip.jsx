import React from 'react'
import { Landmark } from 'lucide-react'
import { isTempleEvent } from '../../content/venue'

/** "Temple event" label for events that happen at the Hare Krishna Vaikuntham temple, not at a residency. */
const TempleChip = ({ event, className = '' }) => {
  if (!isTempleEvent(event)) return null
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-saffron-50 px-3 py-1 text-[12px] font-semibold text-saffron-dark ${className}`}>
      <Landmark size={13} aria-hidden="true" /> Temple event
    </span>
  )
}

export default TempleChip
