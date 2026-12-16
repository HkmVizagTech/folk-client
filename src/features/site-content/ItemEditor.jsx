import React from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Button, Card, Field, Input, Select, Switch, Textarea } from '../../components/ui'
import { ICONS } from '../landing/lib/content'
import ImageSlot from './ImageSlot'

const ICON_LABELS = {
  users: 'People', sparkles: 'Sparkles', book: 'Book', calendar: 'Calendar', seva: 'Seva hands', compass: 'Compass',
  heart: 'Heart', music: 'Music', pin: 'Location pin', home: 'Home', clock: 'Clock', flame: 'Flame', sunrise: 'Sunrise',
}

/**
 * A reorderable list of cards: title, optional tag and caption, icon, picture and a show/hide switch.
 * `fields` picks what each card has: meta (small tag), text ('description' or 'caption'), icon, image.
 */
const ItemEditor = ({ items, onChange, fields, noun = 'card', max = 30 }) => {
  const set = (i, patch) => onChange(items.map((it, k) => (k === i ? { ...it, ...patch } : it)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const remove = (i) => onChange(items.filter((_, k) => k !== i))
  const add = () => onChange([...items, { title: '', active: true }])

  return (
    <div className="space-y-4">
      {items.map((it, i) => (
        <Card key={i} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12px] font-bold uppercase tracking-label text-ink-muted">{noun} {i + 1}</p>
            <div className="flex items-center gap-1">
              <label className="mr-2 flex items-center gap-2 text-[13px] font-semibold text-ink-muted">
                <Switch checked={it.active !== false} onCheckedChange={(v) => set(i, { active: v })} aria-label={`Show ${noun} ${i + 1} on the website`} />
                {it.active !== false ? 'Shown' : 'Hidden'}
              </label>
              <Button type="button" variant="ghost" size="icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={17} /></Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown size={17} /></Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)} aria-label={`Delete ${noun} ${i + 1}`}><Trash2 size={17} /></Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title"><Input value={it.title || ''} maxLength={80} onChange={(e) => set(i, { title: e.target.value })} /></Field>
            {fields.meta && <Field label="Small tag" hint="e.g. Weekly, Monthly"><Input value={it.meta || ''} maxLength={30} onChange={(e) => set(i, { meta: e.target.value })} /></Field>}
            {fields.icon && (
              <Field label="Icon">
                <Select value={it.icon || ''} onChange={(e) => set(i, { icon: e.target.value })}>
                  <option value="">Default</option>
                  {Object.keys(ICONS).map((k) => <option key={k} value={k}>{ICON_LABELS[k] || k}</option>)}
                </Select>
              </Field>
            )}
          </div>
          <Field label={fields.text === 'caption' ? 'Caption' : 'Description'}>
            <Textarea
              value={it[fields.text] || ''}
              maxLength={fields.text === 'caption' ? 140 : 400}
              className="min-h-[84px]"
              onChange={(e) => set(i, { [fields.text]: e.target.value })}
            />
          </Field>
          {fields.image && <ImageSlot value={it.image} onChange={(url) => set(i, { image: url })} />}
        </Card>
      ))}
      {items.length < max && (
        <Button type="button" variant="soft" onClick={add}><Plus size={17} aria-hidden="true" /> Add {noun}</Button>
      )}
    </div>
  )
}

export default ItemEditor
