import React, { useEffect, useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from '../../lib/pgstore'
import { db } from '../../lib/firebase'
import { Button, Card, Field, Input, Skeleton, Textarea } from '../../components/ui'
import ItemEditor from './ItemEditor'
import ImageSlot from './ImageSlot'

const clean = (items, keys) => items
  .filter((it) => (it.title || '').trim())
  .map((it) => {
    const out = { title: it.title.trim(), active: it.active !== false }
    keys.forEach((k) => { if (typeof it[k] === 'string' && it[k].trim()) out[k] = it[k].trim() })
    return out
  })

/**
 * Edits one website section (`programs`, `gallery` or `residency`) and saves it to `site_content/<id>`.
 * With nothing saved yet the editor starts from the wording the site shows today, so an admin changes it instead of retyping it.
 */
const SectionEditor = ({ id, defaults, heading, items: itemCfg, extra }) => {
  const [state, setState] = useState(null) // the form
  const [saved, setSaved] = useState(false) // has an admin saved something before
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const load = async () => {
    setState(null)
    try {
      const snap = await getDoc(doc(db, 'site_content', id))
      setSaved(snap.exists())
      setState(snap.exists() ? { ...defaults, ...snap.data() } : defaults)
    } catch {
      setSaved(false)
      setState(defaults)
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [id])

  if (!state) return <Skeleton className="h-64 w-full rounded-3xl" />
  const list = state[itemCfg.key] || []
  const patch = (p) => { setMsg({ type: '', text: '' }); setState((s) => ({ ...s, ...p })) }

  const save = async () => {
    setBusy(true)
    setMsg({ type: '', text: '' })
    try {
      const payload = { ...state, [itemCfg.key]: clean(list, itemCfg.keys), updatedAt: serverTimestamp() }
      Object.keys(payload).forEach((k) => { if (payload[k] === undefined || payload[k] === '') delete payload[k] })
      await setDoc(doc(db, 'site_content', id), payload)
      setSaved(true)
      setMsg({ type: 'ok', text: 'Saved. The public website now shows this.' })
    } catch (e) {
      setMsg({ type: 'err', text: e.message || 'Could not save. Check the text lengths and try again.' })
    } finally { setBusy(false) }
  }

  const reset = async () => {
    if (!window.confirm('Go back to the original wording for this section? Your edits will be removed.')) return
    setBusy(true)
    try { await deleteDoc(doc(db, 'site_content', id)); await load(); setMsg({ type: 'ok', text: 'Back to the original wording.' }) } catch (e) { setMsg({ type: 'err', text: e.message || 'Could not reset.' }) } finally { setBusy(false) }
  }

  return (
    <div className="space-y-6 pb-44 lg:pb-0">
      <Card className="space-y-4">
        <h3 className="font-display text-[18px] font-semibold">{heading}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {extra?.eyebrow && <Field label="Small label above the title"><Input value={state.eyebrow || ''} maxLength={40} onChange={(e) => patch({ eyebrow: e.target.value })} /></Field>}
          <Field label="Title"><Input value={state.headline || ''} maxLength={100} onChange={(e) => patch({ headline: e.target.value })} /></Field>
          <Field label="Highlighted second line" hint="Shown in colour after the title"><Input value={state.accent || ''} maxLength={100} onChange={(e) => patch({ accent: e.target.value })} /></Field>
        </div>
        <Field label="Intro text"><Textarea value={state.body || ''} maxLength={400} className="min-h-[84px]" onChange={(e) => patch({ body: e.target.value })} /></Field>
        {extra?.more?.length > 0 && (
          <div className="space-y-4 border-t border-line pt-4">
            {extra.more.map((f) => (
              <Field key={f.key} label={f.label} hint={f.hint}>
                {f.area
                  ? <Textarea value={state[f.key] || ''} maxLength={f.max || 400} className="min-h-[72px]" onChange={(e) => patch({ [f.key]: e.target.value })} />
                  : <Input value={state[f.key] || ''} maxLength={f.max || 100} onChange={(e) => patch({ [f.key]: e.target.value })} />}
              </Field>
            ))}
          </div>
        )}
        {extra?.feature && (
          <div className="space-y-4 border-t border-line pt-4">
            <p className="text-[12px] font-bold uppercase tracking-label text-ink-muted">Main card</p>
            <ImageSlot value={state.photo} onChange={(url) => patch({ photo: url })} />
            <Field label="Card title"><Input value={state.cardTitle || ''} maxLength={120} onChange={(e) => patch({ cardTitle: e.target.value })} /></Field>
            <Field label="Card text"><Textarea value={state.cardBody || ''} maxLength={400} className="min-h-[84px]" onChange={(e) => patch({ cardBody: e.target.value })} /></Field>
            <Field label="Button label"><Input value={state.ctaLabel || ''} maxLength={40} onChange={(e) => patch({ ctaLabel: e.target.value })} /></Field>
          </div>
        )}
      </Card>

      <ItemEditor items={list} onChange={(next) => patch({ [itemCfg.key]: next })} fields={itemCfg.fields} noun={itemCfg.noun} max={itemCfg.max} />

      <div className="fixed inset-x-3 bottom-[84px] z-20 flex flex-wrap items-center gap-3 rounded-3xl border border-line bg-white p-4 shadow-premium-xl lg:sticky lg:inset-x-auto lg:bottom-4 lg:z-10">
        <Button onClick={save} loading={busy}><Check size={17} aria-hidden="true" /> Save changes</Button>
        {saved && <Button variant="ghost" onClick={reset} disabled={busy}><RotateCcw size={16} aria-hidden="true" /> Back to original</Button>}
        {msg.text && <p role="status" className={`text-[14px] font-semibold ${msg.type === 'ok' ? 'text-leaf-dark' : 'text-red-600'}`}>{msg.text}</p>}
        <p className="ml-auto text-[13px] text-ink-muted">{saved ? 'Showing your edited version.' : 'Showing the original wording.'}</p>
      </div>
    </div>
  )
}

export default SectionEditor
