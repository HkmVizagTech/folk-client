import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, MapPin, Phone, Users } from 'lucide-react'
import { callApi } from '../../../lib/api'
import { residencySlug } from '../../../lib/seo/site'
import { Badge, Button, Card, Field, Modal, Skeleton, Textarea } from '../../../components/ui'
import { Alert } from '../../staff-common/components'
import { inr, telHref } from '../lib/format'

const TONES = ['bg-navy-100', 'bg-sage', 'bg-blush', 'bg-sand']

/** A FOLK member who does not live in a residency browses them, sees the rent, and asks to join. */
const FindResidency = ({ requests, onChanged, currentResidencyId = '' }) => {
  const switching = !!currentResidencyId
  const [list, setList] = useState(null)
  const [joining, setJoining] = useState(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const asked = new Map((requests || []).map((r) => [r.residencyId, r]))

  useEffect(() => {
    let live = true
    callApi('listPublicResidencies').then((r) => { if (live) setList((Array.isArray(r) ? r : []).filter((x) => x.id !== currentResidencyId && x.kind !== 'classroom')) }).catch(() => { if (live) setList([]) })
    return () => { live = false }
  }, [currentResidencyId])

  const send = async () => {
    setBusy(true); setError('')
    try { await callApi('requestToJoin', { residencyId: joining.id, note }); setJoining(null); setNote(''); await onChanged() }
    catch (e) { setError(e.message || 'Could not send your request. Please try again.') } finally { setBusy(false) }
  }
  const cancel = async (r) => { try { await callApi('cancelJoinRequest', { residencyId: r.residencyId }); await onChanged() } catch (e) { setError(e.message) } }

  if (!list) return <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-64 rounded-3xl" /><Skeleton className="h-64 rounded-3xl" /></div>
  if (!list.length) return <p className="text-[15px] text-ink-muted">{switching ? 'There is no other residency open right now.' : 'No residencies are open for joining right now.'}</p>

  return (
    <>
      {error && !joining && <Alert className="mb-4" onDismiss={() => setError('')}>{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((r, i) => {
          const req = asked.get(r.id)
          return (
            <Card key={r.id || r.name} padded={false} className={`flex flex-col gap-4 rounded-3xl p-6 ${TONES[i % TONES.length]}`}>
              <div className="min-w-0">
                <h3 className="user-text font-display text-[20px] font-semibold leading-snug text-ink">{r.name}</h3>
                {r.address && <p className="user-text mt-1 flex items-start gap-1.5 text-[14px] text-ink-soft"><MapPin size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{r.address}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {r.rentFrom !== null && <span className="rounded-full bg-white/80 px-3 py-1 text-[13px] font-semibold text-ink">From {inr(r.rentFrom)} / month</span>}
                {r.sharing && <span className="rounded-full bg-white/80 px-3 py-1 text-[13px] font-semibold text-ink"><Users size={13} className="mr-1 inline" aria-hidden="true" />{r.sharing}</span>}
              </div>
              {r.amenities.length > 0 && <p className="text-[13px] text-ink-soft">{r.amenities.slice(0, 5).join(' · ')}</p>}
              <div className="mt-auto flex flex-col gap-2.5">
                {req ? (
                  <div className="rounded-2xl bg-white/80 p-3 text-[14px] text-ink">
                    <p className="flex items-center gap-1.5 font-semibold"><Check size={16} aria-hidden="true" /> Request sent {req.status === 'contacted' && <Badge tone="success" size="sm">Guide called</Badge>}</p>
                    <p className="mt-0.5 text-ink-soft">Your FOLK guide will call you about the stay and the rent.</p>
                    <button type="button" onClick={() => cancel(req)} className="mt-0.5 inline-flex min-h-[44px] items-center text-[13px] font-semibold text-ink-muted underline">Cancel request</button>
                  </div>
                ) : r.joinOpen === false ? (
                  <p className="rounded-2xl bg-white/80 p-3 text-center text-[14px] font-semibold text-ink">Full right now</p>
                ) : (
                  <Button size="lg" className="w-full" onClick={() => { setError(''); setJoining(r) }}>{switching ? 'Request to switch here' : 'Request to join'}</Button>
                )}
                <div className="flex gap-2.5">
                  <Link href={`/residency/${residencySlug(r.name)}`} className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-[14px] font-semibold text-ink active:scale-[0.98]">Details <ArrowUpRight size={16} aria-hidden="true" /></Link>
                  {telHref(r.contactPhone) && <a href={telHref(r.contactPhone)} className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-[14px] font-semibold text-ink active:scale-[0.98]"><Phone size={15} aria-hidden="true" /> Call</a>}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={!!joining} onClose={() => setJoining(null)} title={joining ? `${switching ? 'Switch to' : 'Join'} ${joining.name}` : ''} size="sm"
        footer={<><Button variant="ghost" onClick={() => setJoining(null)}>Close</Button><Button loading={busy} onClick={send}>Send request</Button></>}>
        <div className="space-y-4">
          {error && <Alert>{error}</Alert>}
          {joining && (
            <p className="rounded-2xl bg-saffron-50 p-4 text-[14px] text-ink-soft">
              {joining.rentFrom !== null ? <>Rent starts from <strong>{inr(joining.rentFrom)} a month</strong>. </> : null}
              {switching ? 'Your current stay continues until the new residency guide approves. Any rent still unpaid at your current residency stays with it. ' : ''}Your FOLK guide and the residency guide will call you to explain the stay, the rent and the rules. Nothing is charged now.
            </p>
          )}
          <Field label="Anything they should know? (optional)"><Textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="When would you like to join? Studying or working nearby?" /></Field>
        </div>
      </Modal>
    </>
  )
}

export default FindResidency
