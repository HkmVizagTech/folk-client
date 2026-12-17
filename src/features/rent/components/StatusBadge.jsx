import React from 'react'
import { Badge } from '../../../components/ui'
import { STATUS } from '../lib/format'

const StatusBadge = ({ status }) => {
  const s = STATUS[status] || STATUS.due
  return <Badge tone={s.tone} size="sm" className="whitespace-nowrap">{s.label}</Badge>
}
export default StatusBadge
