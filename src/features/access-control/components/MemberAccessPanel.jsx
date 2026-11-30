import React from 'react'
import { ShieldCheck, RotateCcw } from 'lucide-react'
import { Avatar, Badge, Button, Card } from '../../../components/ui'
import { roleLabel } from '../../../lib/access/modules'
import { DEFAULT_IDS, GRANTABLE_IDS, PRESETS, moduleInfo } from '../lib/descriptions'
import ModuleRow from './ModuleRow'

const Section = ({ title, hint, ids, member, saving, onToggle }) => (
  <section className="mt-5">
    <h3 className="text-[12px] font-semibold uppercase tracking-label text-ink-muted">{title}</h3>
    <p className="text-[13px] text-ink-muted mt-0.5">{hint}</p>
    <ul className="mt-1 divide-y divide-line/70">
      {ids.map((id) => (
        <ModuleRow key={id} info={moduleInfo(id)} checked={member.granted.includes(id)} disabled={saving} onChange={(on) => onToggle(id, on)} />
      ))}
    </ul>
  </section>
)

/** Module switches for the selected member, with one-tap presets. */
const MemberAccessPanel = ({ member, saving, onChange, onReset }) => {
  const locked = member.role === 'admin' || member.role === 'folks_head'
  const toggle = (id, on) => onChange(member, on ? [...member.granted, id] : member.granted.filter((m) => m !== id))
  const sameAs = (list) => member.customised && list.length === member.granted.length && list.every((id) => member.granted.includes(id))

  return (
    <Card padded={false}>
      <Card.Header className="flex-wrap items-center gap-y-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={member.displayName} src={member.photo} size="lg" />
          <div className="min-w-0">
            <Card.Title className="truncate">{member.displayName}</Card.Title>
            <p className="text-[13px] text-ink-muted">{roleLabel(member.role)}{member.phone ? ` · ${member.phone}` : ''}</p>
          </div>
        </div>
        <Badge tone={locked ? 'maroon' : member.customised ? 'saffron' : 'neutral'} dot>{locked ? 'Role access' : member.customised ? 'Custom' : 'Role defaults'}</Badge>
      </Card.Header>
      <Card.Body>
        {locked ? (
          <div className="flex gap-3 rounded-xl bg-navy-50 p-4 text-[14px] text-navy">
            <ShieldCheck size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
            <p>{member.role === 'admin' ? 'Admins can open every section.' : 'FOLK guides can open every team and member section. Change their role in Members to adjust this.'}</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Presets">
              {PRESETS.map((p) => (
                <Button key={p.key} variant={sameAs(p.modules) ? 'primary' : 'secondary'} size="sm" disabled={saving} onClick={() => onChange(member, p.modules)}>{p.label}</Button>
              ))}
              {member.customised && (
                <Button variant="ghost" size="sm" disabled={saving} onClick={() => onReset(member)}><RotateCcw size={15} aria-hidden="true" /> Use role defaults</Button>
              )}
            </div>
            <Section title="Included as standard" hint="On for every member unless you switch it off." ids={DEFAULT_IDS} member={member} saving={saving} onToggle={toggle} />
            <Section title="Grant on request" hint="Off until you switch it on for this member." ids={GRANTABLE_IDS} member={member} saving={saving} onToggle={toggle} />
            <p className="mt-5 text-[12.5px] text-ink-muted">Home, profile, gallery, about and contact are always available.</p>
          </>
        )}
      </Card.Body>
    </Card>
  )
}

export default MemberAccessPanel
