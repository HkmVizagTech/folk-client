import React, { useEffect, useState } from 'react'
import {
  ArrowLeft, Briefcase, CalendarCheck, CalendarDays, Flame, Compass, GraduationCap, HeartHandshake, Landmark, MapPin, MessageCircle, Phone, Trophy, UserRound, Users,
} from 'lucide-react'
import { callApi } from '../../lib/api'
import { Avatar, Badge, Button, Card } from '../../components/ui'
import { Page, Section, EmptyState } from '../../components/common'
import { levelLabel } from '../devotees/lib/levels'

const fmtDate = (v) => {
  if (!v) return ''
  const d = new Date(String(v).length <= 10 ? `${v}T00:00:00` : v)
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

const Stat = ({ icon: Icon, label, value, tone }) => (
  <div className={`rounded-3xl p-4 ${tone}`}>
    <Icon size={18} aria-hidden="true" />
    <p className="mt-2 font-display text-[26px] font-semibold leading-none text-ink">{value}</p>
    <p className="mt-1 text-[13px] text-ink-muted">{label}</p>
  </div>
)

const Fact = ({ label, value }) => value ? (
  <div className="min-w-0">
    <dt className="text-[12px] font-medium uppercase tracking-wide text-ink-soft">{label}</dt>
    <dd className="mt-0.5 break-words text-[15px] text-ink">{value}</dd>
  </div>
) : null

const Facts = ({ title, icon: Icon, children }) => (
  <Card>
    <h3 className="mb-4 flex items-center gap-2 font-display text-[17px] font-semibold text-ink"><Icon size={18} className="text-saffron-dark" aria-hidden="true" />{title}</h3>
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>
  </Card>
)

const Empty = ({ children }) => <p className="text-[14px] text-ink-muted">{children}</p>

export const useMemberProfile = (memberId) => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    setData(null); setError('')
    callApi('getMemberProfile', { memberId }).then((r) => { if (live) setData(r) }).catch((e) => { if (live) setError(e.message || 'Could not load this member') })
    return () => { live = false }
  }, [memberId])
  return { data, error }
}

const MemberProfileView = ({ data }) => {
  const { member: m, japa, classes, events, yatras, followUps } = data
  const sevas = data.sevas || []
  const stays = data.stays || []
  const place = [m.city, m.state, m.country].filter(Boolean).join(', ')
  const phoneDigits = (m.phone || '').replace(/\D/g, '')

  return (
    <div>
      <Card className="mb-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-28 w-28 shrink-0 overflow-hidden rounded-[2rem] bg-saffron-100 sm:h-32 sm:w-32">
            {m.photo && !m.photo.includes('dicebear')
              ? <img src={m.photo} alt={m.name} className="h-full w-full object-cover" />
              : <div className="flex h-full w-full items-center justify-center"><Avatar name={m.name} size="xl" /></div>}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <Badge tone="saffron" size="sm">FOLK member</Badge>
              {m.level && <Badge tone="maroon" size="sm">{levelLabel(m.level)}</Badge>}
              {m.residency && <Badge tone="leaf" size="sm"><Landmark size={12} aria-hidden="true" />{m.residency.name}</Badge>}
            </div>
            <h1 className="mt-2 font-display text-[28px] font-semibold leading-tight text-navy">{m.name || 'Unnamed'}</h1>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-ink-muted">
              {m.phone && <span className="flex items-center gap-1.5"><Phone size={14} aria-hidden="true" />{m.phone}</span>}
              {place && <span className="flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" />{place}</span>}
              {m.joinedAt && <span>Joined {fmtDate(m.joinedAt)}</span>}
            </p>
            {phoneDigits.length >= 10 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`tel:${m.phone}`}><Button size="sm" variant="secondary"><Phone size={15} aria-hidden="true" /> Call</Button></a>
                <a href={`https://wa.me/${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}`} target="_blank" rel="noopener noreferrer"><Button size="sm" variant="secondary"><MessageCircle size={15} aria-hidden="true" /> WhatsApp</Button></a>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat icon={Flame} label="Japa streak (days)" value={japa.streak} tone="bg-saffron-50" />
        <Stat icon={Trophy} label="Best streak (days)" value={japa.longestStreak} tone="bg-marigold-light/40" />
        <Stat icon={Flame} label={`Japa days logged · ${japa.totalRounds || 0} rounds`} value={japa.totalDays || 0} tone="bg-saffron-50" />
        <Stat icon={CalendarCheck} label={`FOLK classes · ${classes.last8Weeks} in 8 weeks`} value={classes.total} tone="bg-leaf-50" />
        <Stat icon={CalendarDays} label="Events attended" value={events.total} tone="bg-navy-50" />
        <Stat icon={Compass} label="Yatras registered" value={yatras.length} tone="bg-marigold-light/40" />
      </div>

      <div className="mb-8 grid gap-5 lg:grid-cols-2">
        <Facts title="Personal" icon={UserRound}>
          <Fact label="Date of birth" value={fmtDate(m.dob)} />
          <Fact label="Email" value={m.email} />
          <Fact label="Address" value={m.address} />
          <Fact label="Centre" value={m.center} />
          {!m.dob && !m.email && !m.address && !m.center && <Empty>Nothing added yet.</Empty>}
        </Facts>
        <Facts title="Family" icon={Users}>
          <Fact label="Father's name" value={m.fatherName} />
          <Fact label="Father's phone" value={m.fatherPhone} />
          {!m.fatherName && !m.fatherPhone && <Empty>No family details added yet.</Empty>}
        </Facts>
        <Facts title="Study & work" icon={m.college || m.studyYear ? GraduationCap : Briefcase}>
          <Fact label="Occupation" value={m.occupation} />
          <Fact label="Qualification" value={m.qualification} />
          <Fact label="College" value={m.college} />
          <Fact label="Year" value={m.studyYear} />
          {!m.occupation && !m.qualification && !m.college && !m.studyYear && <Empty>Nothing added yet.</Empty>}
        </Facts>
        <Facts title="FOLK" icon={HeartHandshake}>
          <Fact label="Residency" value={m.residency?.name} />
          <Fact label="Devotee (guide)" value={m.guideName} />
          <Fact label="Guide phone" value={m.guidePhone} />
          <Fact label="Level" value={m.level ? levelLabel(m.level) : ''} />
          <Fact label="Stage" value={m.stage} />
          {!m.residency && !m.guideName && !m.level && !m.stage && <Empty>Not placed in a residency yet.</Empty>}
        </Facts>
      </div>

      <Section title="Daily japa" description={`Target ${japa.target} rounds a day${japa.lastDate ? ` · last logged ${fmtDate(japa.lastDate)}` : ''}`}>
        <Card>
          {japa.logs.length === 0 ? <Empty>No japa logged yet.</Empty> : (
            <ul className="divide-y divide-line/70">
              {japa.logs.map((l) => (
                <li key={l.date} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                  <span className="text-ink">{fmtDate(l.date)}</span>
                  <span className="flex items-center gap-2 text-ink-muted">{l.rounds}{l.target ? ` / ${l.target}` : ''} rounds{l.completed && <Badge tone="success" size="sm">Done</Badge>}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="FOLK classes" description={`${classes.total} attended in total${classes.lastDate ? ` · last ${fmtDate(classes.lastDate)}` : ''}`}>
          <Card>
            {classes.recent.length === 0 ? <Empty>No classes attended yet.</Empty> : (
              <ul className="divide-y divide-line/70">
                {classes.recent.map((c, i) => (
                  <li key={`${c.date}-${i}`} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                    <span className="text-ink">{fmtDate(c.date)}</span>
                    <span className="text-ink-muted">{c.residency}{c.visitor ? ' · visitor' : ''}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Section>
        <Section title="Events attended" description={`${events.total} in total`}>
          <Card>
            {events.recent.length === 0 ? <Empty>No events attended yet.</Empty> : (
              <ul className="divide-y divide-line/70">
                {events.recent.map((e, i) => (
                  <li key={`${e.title}-${i}`} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                    <span className="min-w-0 truncate text-ink">{e.title}</span>
                    <span className="shrink-0 text-ink-muted">{fmtDate(e.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Section>
        <Section title="Yatras">
          <Card>
            {yatras.length === 0 ? <Empty>No yatra registrations.</Empty> : (
              <ul className="divide-y divide-line/70">
                {yatras.map((t, i) => (
                  <li key={`${t.title}-${i}`} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                    <span className="min-w-0 truncate text-ink">{t.title}</span>
                    <Badge tone={t.status === 'confirmed' ? 'success' : 'neutral'} size="sm">{t.status || 'registered'}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Section>
        <Section title="Volunteer seva" description={`${sevas.length} registration${sevas.length === 1 ? '' : 's'}`}>
          <Card>
            {sevas.length === 0 ? <Empty>No volunteer registrations.</Empty> : (
              <ul className="divide-y divide-line/70">
                {sevas.map((v, i) => (
                  <li key={`${v.title}-${i}`} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                    <span className="min-w-0 truncate text-ink">{v.title}</span>
                    <Badge tone={v.status === 'completed' ? 'success' : v.status === 'cancelled' ? 'neutral' : 'saffron'} size="sm">{v.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Section>
        <Section title="Stay & rent">
          <Card>
            {stays.length === 0 ? <Empty>No residency stay.</Empty> : (
              <ul className="divide-y divide-line/70">
                {stays.map((st, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                    <span className="min-w-0"><span className="block truncate text-ink">{st.residency}</span><span className="text-[12.5px] text-ink-soft">{fmtDate(st.startDate)}{st.endDate ? ` – ${fmtDate(st.endDate)}` : ' – now'} · ₹{st.monthlyRent}/month</span></span>
                    <Badge tone={st.status === 'active' ? 'success' : 'neutral'} size="sm">{st.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Section>
        <Section title="Follow-ups" description={data.nextFollowUpDate ? `Next on ${fmtDate(data.nextFollowUpDate)}` : undefined}>
          <Card>
            {followUps.length === 0 ? <Empty>No follow-up notes yet.</Empty> : (
              <ul className="space-y-3">
                {followUps.map((f, i) => (
                  <li key={i} className="text-[14px]">
                    <p className="text-ink">{f.note}</p>
                    <p className="mt-0.5 text-[12.5px] text-ink-soft">{fmtDate(f.at)}{f.guideName ? ` · ${f.guideName}` : ''}{f.channel ? ` · ${f.channel}` : ''}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </Section>
      </div>
    </div>
  )
}


export { MemberProfileView }

const MemberProfilePage = ({ memberId, setActiveTab }) => {
  const { data, error } = useMemberProfile(memberId)
  const back = <Button variant="secondary" size="sm" onClick={() => (window.history.length > 1 ? window.history.back() : setActiveTab('devotees'))}><ArrowLeft size={16} aria-hidden="true" /> Back</Button>

  if (error) return <Page><div className="mb-4">{back}</div><EmptyState icon={UserRound} title="Can't open this profile" description={error} /></Page>
  if (!data) return <Page><div className="mb-4">{back}</div><p className="text-[15px] text-ink-muted">Loading profile…</p></Page>
  return <Page><div className="mb-4">{back}</div><MemberProfileView data={data} /></Page>
}

export default MemberProfilePage
