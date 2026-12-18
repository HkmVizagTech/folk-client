import React from 'react'
import { Users } from 'lucide-react'
import EmptyState from '../../../../components/common/EmptyState'
import Button from '../../../../components/ui/Button'
import Skeleton from '../../../../components/ui/Skeleton'
import Pagination from '../../../../components/ui/Pagination'
import { usePagination } from '../../../../hooks/usePagination'
import Alert from '../Alert'
import RegistrationsSummary from './RegistrationsSummary'
import RegistrationFilters from './RegistrationFilters'
import RegistrationCard from './RegistrationCard'
import RegistrationsTable from './RegistrationsTable'

const Loading = () => (
  <div className="space-y-3" aria-busy="true">
    {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
  </div>
)

const describeScope = (f, trips) => {
  if (!f.active) return ''
  const parts = []
  if (f.trip !== 'all') parts.push(trips.find((t) => t.id === f.trip)?.title || 'this yatra')
  if (f.guide !== 'all') parts.push(f.guide === 'none' ? 'members with no guide' : `guide ${f.guides.find((g) => g.id === f.guide)?.name || ''}`.trim())
  if (f.status !== 'all') parts.push(f.status)
  if (f.method !== 'all') parts.push(f.method === 'cash' ? 'offline payments' : 'online payments')
  if (f.search) parts.push(`“${f.search}”`)
  return parts.join(' · ')
}

/** Presentational registrations console: summary, filters, then cards (<xl) or table (xl+). */
const RegistrationsView = ({ trips, registrations, loading, filters, resolve, actions, cash, onExport }) => {
  const total = registrations.length
  const rows = filters.filtered
  const pager = usePagination(rows, { pageSize: 25, resetKey: `${rows.length}:${rows[0]?.id}` })

  let body
  if (loading && total === 0) {
    body = <Loading />
  } else if (rows.length === 0) {
    body = (
      <EmptyState
        icon={Users}
        title={total === 0 ? 'No registrations yet' : 'Nothing matches these filters'}
        description={total === 0
          ? 'Once a trip is published with registrations open, every devotee who books a seat appears here.'
          : 'Try a different trip, status or payment method — or clear the filters to see everything.'}
        action={total > 0 ? <Button variant="soft" onClick={filters.clear}>Clear filters</Button> : null}
      />
    )
  } else {
    body = (
      <>
        <div ref={pager.anchorRef} className="scroll-mt-24" />
        <div className="space-y-3 min-[1600px]:hidden">
          {pager.pageItems.map((reg) => (
            <div key={reg.id} data-reveal>
              <RegistrationCard
                reg={reg} pay={resolve(reg)} busy={actions.busyId === reg.id}
                expanded={actions.noteOpen === reg.id} actions={actions} cash={cash}
              />
            </div>
          ))}
        </div>
        <RegistrationsTable registrations={pager.pageItems} resolve={resolve} busyId={actions.busyId} noteOpen={actions.noteOpen} actions={actions} cash={cash} />
        <Pagination pager={pager} label="registrations" />
      </>
    )
  }

  return (
    <div className="space-y-6">
      <RegistrationsSummary summary={filters.summary} scope={describeScope(filters, trips)} />
      <RegistrationFilters filters={filters} trips={trips} total={total} onExport={onExport} />
      {actions.error && <Alert>{actions.error}</Alert>}
      {body}
    </div>
  )
}

export default RegistrationsView
