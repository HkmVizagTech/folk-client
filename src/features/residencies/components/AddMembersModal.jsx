import React, { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Button, Input, Modal, Switch } from '../../../components/ui'
import { useFirestore } from '../../../hooks/useFirestore'

const nameOf = (u) => u.name || u.fullName || u.displayName || 'Unnamed'

/** Admin or the residency's guide: pick members from everyone on the platform and put them in this residency. */
const AddMembersModal = ({ open, residencyId, isAdmin, existing, busy, onClose, onAssign }) => {
  const { data: users, loading } = useFirestore(open ? 'users' : null)
  const [term, setTerm] = useState('')
  const [picked, setPicked] = useState(() => new Set())
  const [manage, setManage] = useState(false)

  // A fresh open starts clean: never carry the previous batch's schedule right over.
  useEffect(() => { if (open) { setManage(false); setPicked(new Set()); setTerm('') } }, [open])

  const inHere = useMemo(() => new Set(existing.map((m) => m.id)), [existing])
  const rows = useMemo(() => {
    const t = term.trim().toLowerCase()
    return users
      .filter((u) => !inHere.has(u.id) && (isAdmin ? u.role !== 'admin' : (u.role || 'devotee') === 'devotee'))
      .filter((u) => !t || nameOf(u).toLowerCase().includes(t) || String(u.phone || '').includes(t))
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
      .slice(0, 100)
  }, [users, inHere, term, isAdmin])

  const toggle = (id) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <Modal
      open={open} onClose={onClose} title="Add members" description="People already in another residency are moved here." size="md"
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button loading={busy} disabled={!picked.size} onClick={() => { onAssign([...picked], manage); setPicked(new Set()) }}>Add {picked.size || ''}</Button></>}
    >
      <div className="relative mb-3">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
        <Input className="pl-10" placeholder="Search by name or phone" value={term} onChange={(e) => setTerm(e.target.value)} />
      </div>
      {isAdmin && (
        <label className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-2.5 text-[14px] text-ink">
          They can change this residency&apos;s class schedule
          <Switch checked={manage} onCheckedChange={setManage} />
        </label>
      )}
      {loading ? <p className="text-[14px] text-ink-muted">Loading…</p> : rows.length === 0 ? <p className="text-[14px] text-ink-muted">No one found.</p> : (
        <ul className="divide-y divide-line/70">
          {rows.map((u) => (
            <li key={u.id}>
              <label className="flex cursor-pointer items-center gap-3 py-2.5">
                <input type="checkbox" className="h-5 w-5 accent-navy" checked={picked.has(u.id)} onChange={() => toggle(u.id)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-ink">{nameOf(u)}</span>
                  <span className="block text-[13px] text-ink-muted">{u.phone || 'No phone'}{u.residencyId && u.residencyId !== residencyId ? ' · in another residency' : ''}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

export default AddMembersModal
