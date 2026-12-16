import React from 'react'
import { Card } from '../../../components/ui'
import { DataTable } from '../../staff-common/components'
import { cn } from '../../../lib/utils'

const columns = (onOpen) => [
  { key: 'name', header: 'Guide', mobile: 'title', cell: (g) => <button type="button" onClick={() => onOpen(g.id)} className="text-left font-semibold text-navy underline-offset-2 hover:underline">{g.name}</button> },
  { key: 'members', header: 'Members', align: 'right', cell: (g) => g.members },
  { key: 'quiet', header: 'Quiet 7+ days', align: 'right', cell: (g) => <span className={cn(g.quiet > 0 && 'font-semibold text-red-700')}>{g.quiet}</span> },
  { key: 'followups', header: 'Follow-ups', align: 'right', cell: (g) => g.followups },
]

const GuidesTable = ({ guides, onOpen }) => (
  <Card data-reveal padded={false} className="overflow-hidden">
    <Card.Header className="pb-4"><Card.Title>FOLK guides</Card.Title></Card.Header>
    <DataTable columns={columns(onOpen)} rows={guides} getRowKey={(g) => g.id} />
  </Card>
)

export default GuidesTable
