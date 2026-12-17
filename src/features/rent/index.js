import React, { useCallback, useEffect, useState } from 'react'
import { callApi } from '../../lib/api'
import { Skeleton } from '../../components/ui'
import { Page, PageHeader } from '../../components/common'
import { Alert } from '../staff-common/components'
import RentDashboard from './components/RentDashboard'
import FindResidency from './components/FindResidency'

/** "Stay & rent": a resident's rent, or (for everyone else) the residencies they can ask to join. */
const StayPage = () => {
  const [rent, setRent] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try { setRent(await callApi('getMyRent')); setError('') } catch (e) { setError(e.message || 'Could not load your stay') }
  }, [])
  useEffect(() => { load() }, [load])

  const resident = !!rent?.stay && rent.stay.status === 'active'
  return (
    <Page width="max-w-4xl" className="pb-10">
      <PageHeader
        kicker={resident ? 'My stay' : 'FOLK residency'}
        title={resident ? 'Stay & rent' : 'Stay in a FOLK residency'}
        description={resident ? `You live at ${rent.stay.residencyName}.` : 'Live with like-minded friends, away from unhealthy habits. See the rent, then send a request: your guide will call you.'}
      />
      {error && <Alert className="mb-4">{error}</Alert>}
      {!rent && !error && <Skeleton className="h-64 rounded-3xl" />}
      {rent && (resident ? (
        <div className="space-y-10">
          <RentDashboard rent={rent} />
          <section>
            <h2 className="font-display text-[20px] font-semibold text-ink">Other FOLK residencies</h2>
            <p className="mb-4 mt-1 text-[14px] text-ink-muted">See the details and rent of other residencies. Want to move? Ask to switch and the new residency guide will call you. You can see other residencies, but not the people living in them.</p>
            <FindResidency requests={rent.requests} onChanged={load} currentResidencyId={rent.stay.residencyId} />
          </section>
        </div>
      ) : <FindResidency requests={rent.requests} onChanged={load} />)}
    </Page>
  )
}

export default StayPage
