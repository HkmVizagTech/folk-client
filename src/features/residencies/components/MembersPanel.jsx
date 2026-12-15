import React, { useCallback, useEffect, useState } from 'react'
import { UserMinus, UserPlus, Users } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { Button, Switch } from '../../../components/ui'
import { Alert, PanelCard } from '../../staff-common/components'
import AddMembersModal from './AddMembersModal'

/**
 * The people of this residency. Everyone in it sees names; only an admin assigns people to it, takes them out, or
 * switches on "can change the schedule" (the server refuses anyone else).
 */
const MembersPanel = ({ residencyId, isAdmin, canManage, onChanged, addRequest = 0 }) => {
  const [members, setMembers] = useState(null)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(() => callApi('getResidencyMembers', { residencyId }).then(setMembers).catch((e) => setError(e.message)), [residencyId])
  useEffect(() => { load() }, [load])
  useEffect(() => { if (addRequest > 0 && isAdmin) setAdding(true) }, [addRequest, isAdmin])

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
      icon={Users} tone="maroon" title="Members" description={isAdmin ? 'Assign members and choose who can change the schedule.' : undefined}
      actions={isAdmin && <Button size="sm" onClick={() => setAdding(true)}><UserPlus size={15} aria-hidden="true" /> Add members</Button>}
    >
      {error && <Alert className="mb-3" onDismiss={() => setError('')}>{error}</Alert>}
      {!members ? <p className="text-[14px] text-ink-muted">Loading…</p> : members.length === 0 ? (
        <p className="text-[14px] text-ink-muted">{isAdmin ? 'No members yet. Add the people who belong to this residency.' : 'No members yet.'}</p>
      ) : (
        <ul className="divide-y divide-line/70">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium text-ink">{m.name}</p>
                {(canManage || isAdmin) && m.phone && <p className="text-[13px] text-ink-muted">{m.phone}</p>}
              </div>
              {isAdmin ? (
                <>
                  <label className="flex items-center gap-2 text-[13px] text-ink-muted">
                    Can change schedule
                    <Switch checked={m.manages} disabled={busyId === m.id} onCheckedChange={(v) => assign([m.id], v, m.id)} aria-label={`${m.name} can change the schedule`} />
                  </label>
                  <Button size="icon" variant="ghost" aria-label={`Remove ${m.name}`} disabled={busyId === m.id} onClick={() => remove(m)}><UserMinus size={16} /></Button>
                </>
              ) : m.manages && <span className="text-[12px] font-semibold text-saffron-dark">Manages schedule</span>}
            </li>
          ))}
        </ul>
      )}
      {isAdmin && <AddMembersModal open={adding} residencyId={residencyId} existing={members || []} busy={busyId === 'bulk'} onClose={() => setAdding(false)} onAssign={async (ids, manage) => { if (await assign(ids, manage)) setAdding(false) }} />}
    </PanelCard>
  )
}

export default MembersPanel
