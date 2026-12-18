import MemberLink from '../../member-profile/MemberLink'
import React, { useCallback, useEffect, useState } from 'react'
import { UserMinus, UserPlus, Users } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Button, Pagination, Switch } from '../../../components/ui'
import { usePagination } from '../../../hooks/usePagination'
import { Alert, PanelCard } from '../../staff-common/components'
import AddMembersModal from './AddMembersModal'

/**
 * The people of this residency. Everyone in it sees names. An admin or a guide who runs it also sees each member's
 * activity, adds and removes members; only an admin switches on "can change the schedule" (the server refuses
 * anyone else).
 */
const MembersPanel = ({ residencyId, isAdmin, canManage, onChanged, addRequest = 0 }) => {
  const [members, setMembers] = useState(null)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [busyId, setBusyId] = useState('')
  const pager = usePagination(members || [], { pageSize: 10, resetKey: residencyId })

  const load = useCallback(() => callApi('getResidencyMembers', { residencyId }).then(setMembers).catch((e) => setError(e.message)), [residencyId])
  useEffect(() => { load() }, [load])
  useEffect(() => { if (addRequest > 0 && canManage) setAdding(true) }, [addRequest, canManage])

  const assign = async (userIds, manage, id = '') => {
    setBusyId(id || 'bulk'); setError('')
    try { await callApi('assignResidency', { userIds, residencyId, manage }); await load(); onChanged?.(); return true } catch (e) { setError(e.message); return false } finally { setBusyId('') }
  }
  const remove = async (m) => {
    if (!window.confirm(`Take ${m.name} out of this residency?`)) return
    setBusyId(m.id); setError('')
    try { await callApi('assignResidency', { userIds: [m.id], residencyId: null }); await load(); onChanged?.() } catch (e) { setError(e.message) } finally { setBusyId('') }
  }

  return (
    <PanelCard
      icon={Users} tone="maroon" title="Members" description={isAdmin ? 'Assign members and choose who can change the schedule.' : canManage ? 'Their classes and japa at a glance.' : undefined}
      actions={canManage && <Button size="sm" onClick={() => setAdding(true)}><UserPlus size={15} aria-hidden="true" /> Add members</Button>}
    >
      {error && <Alert className="mb-3" onDismiss={() => setError('')}>{error}</Alert>}
      {!members ? <p className="text-[14px] text-ink-muted">Loading…</p> : members.length === 0 ? (
        <p className="text-[14px] text-ink-muted">{canManage ? 'No members yet. Add the people who belong to this residency.' : 'No members yet.'}</p>
      ) : (
        <>
        <ul ref={pager.anchorRef} className="scroll-mt-24 divide-y divide-line/70">
          {pager.pageItems.map((m) => (
            <li key={m.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium text-ink">{canManage ? <MemberLink memberId={m.id} className="hover:text-saffron-dark hover:underline">{m.name}</MemberLink> : m.name}</p>
                {canManage && m.phone && <p className="text-[13px] text-ink-muted">{m.phone}{m.guideName ? ` · Guide: ${m.guideName}` : ''}</p>}
                {canManage && (
                  <p className="mt-0.5 flex flex-wrap gap-x-3 text-[12.5px] text-ink-soft">
                    <span>{m.classes8w} {m.classes8w === 1 ? 'class' : 'classes'} in 8 weeks{m.lastClass ? `, last ${m.lastClass}` : ''}</span>
                    <span>{m.streak ? `${m.streak}-day japa streak` : 'No japa streak'}</span>
                  </p>
                )}
              </div>
              {canManage ? (
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  {isAdmin && (
                    <label className="flex items-center gap-2 whitespace-nowrap text-[13px] text-ink-muted">
                      Can change schedule
                      <Switch checked={m.manages} disabled={busyId === m.id} onCheckedChange={(v) => assign([m.id], v, m.id)} aria-label={`${m.name} can change the schedule`} />
                    </label>
                  )}
                  <Button size="icon" variant="ghost" aria-label={`Remove ${m.name}`} disabled={busyId === m.id} onClick={() => remove(m)}><UserMinus size={16} /></Button>
                </div>
              ) : m.manages && <span className="text-[12px] font-semibold text-saffron-dark">Manages schedule</span>}
            </li>
          ))}
        </ul>
        <Pagination pager={pager} label="members" sizes={[10, 25, 50]} className="mt-4" />
        </>
      )}
      {canManage && <AddMembersModal open={adding} residencyId={residencyId} isAdmin={isAdmin} existing={members || []} busy={busyId === 'bulk'} onClose={() => setAdding(false)} onAssign={async (ids, manage) => { if (await assign(ids, isAdmin ? manage : undefined)) setAdding(false) }} />}
    </PanelCard>
  )
}

export default MembersPanel
