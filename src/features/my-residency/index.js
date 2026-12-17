import React, { useEffect, useState } from 'react'
import { Landmark, MapPin, Users } from 'lucide-react'
import { callApi } from '../../lib/api'
import { consumeOpenId } from '../../lib/openOnce'
import { residencyIdsOf } from '../../lib/access/modules'
import { Badge, Card } from '../../components/ui'
import { Page, PageHeader } from '../../components/common'
import ResidencyView from '../residencies/ResidencyView'
import { classWhen } from '../residencies/lib/format'

/**
 * "My residency". A member sees their one residency. A FOLK guide who runs several sees them as cards and opens one;
 * the server only answers for the residencies that person belongs to or runs.
 */
const MyResidency = ({ user }) => {
  const ids = residencyIdsOf(user)
  const [list, setList] = useState(null)
  const [openId, setOpenId] = useState(() => { const want = consumeOpenId('residency'); return want && ids.includes(want) ? want : ids.length === 1 ? ids[0] : '' })

  useEffect(() => {
    const h = () => { const id = consumeOpenId('residency'); if (id && ids.includes(id)) setOpenId(id) }
    window.addEventListener('folk:open-residency', h)
    return () => window.removeEventListener('folk:open-residency', h)
  }, [ids])

  useEffect(() => {
    if (ids.length < 2) return undefined
    let live = true
    callApi('listMyResidencies').then((r) => { if (live) setList(r) }).catch(() => { if (live) setList([]) })
    return () => { live = false }
  }, [ids.length])

  if (openId) return <ResidencyView key={openId} residencyId={openId} onBack={ids.length > 1 ? () => setOpenId('') : undefined} />

  return (
    <Page width="max-w-5xl" className="pb-10">
      <PageHeader kicker="Guide" title="My residencies" description="The residencies you run. Open one to see its members, their activity and its classes." />
      <div className="grid gap-4 sm:grid-cols-2 min-[1500px]:grid-cols-3">
        {(list || []).map((r) => (
          <Card key={r.id} interactive className="flex cursor-pointer flex-col gap-3" onClick={() => setOpenId(r.id)}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-display text-[18px] font-semibold text-ink">{r.name}</h3>
                {r.address && <p className="flex items-center gap-1 truncate text-[13px] text-ink-muted"><MapPin size={13} aria-hidden="true" />{r.address}</p>}
              </div>
              {!r.active ? <Badge tone="warning" size="sm">Paused</Badge> : <Badge tone="success" size="sm" dot>Active</Badge>}
            </div>
            <p className="inline-flex items-center gap-1.5 text-[14px] text-ink-soft"><Users size={15} aria-hidden="true" />{r.memberCount} {r.memberCount === 1 ? 'member' : 'members'}</p>
            <p className="text-[14px] text-ink-soft"><Landmark size={14} className="mr-1 inline" aria-hidden="true" />{r.nextClass ? `Next class: ${classWhen(r.nextClass, r.timezone)}` : 'No class scheduled yet'}</p>
          </Card>
        ))}
        {list && list.length === 0 && <p className="text-[14px] text-ink-muted">No residencies yet.</p>}
      </div>
    </Page>
  )
}

export default MyResidency
