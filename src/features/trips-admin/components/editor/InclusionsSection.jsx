import React from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Input, Textarea } from '../../../../components/ui/Field'
import Button from '../../../../components/ui/Button'
import { IconButton, StringListEditor } from '../FormBits'
import { useEditor } from './EditorContext'

const InclusionsSection = () => {
  const { form, setField } = useEditor()
  const faqs = form.faqs || []
  const setFaq = (i, k, v) => setField('faqs', faqs.map((f, j) => (j === i ? { ...f, [k]: v } : f)))
  return (
    <>
      <StringListEditor label="Inclusions" items={form.inclusions} onChange={(v) => setField('inclusions', v)} placeholder="AC bus travel, prasadam, accommodation" />
      <div className="h-px bg-line" aria-hidden="true" />
      <StringListEditor label="Exclusions" items={form.exclusions} onChange={(v) => setField('exclusions', v)} placeholder="Personal shopping, entry tickets" />
      <div className="h-px bg-line" aria-hidden="true" />
      <div className="space-y-3">
        <div>
          <p className="text-[14px] font-semibold text-ink">Questions &amp; answers</p>
          <p className="text-[13px] text-ink-muted">Shown on the trip page after the standard ones (payment, meeting point, cancelling). Up to 20.</p>
        </div>
        {faqs.map((f, i) => (
          <div key={i} className="space-y-2 rounded-2xl border border-line bg-paper/60 p-4">
            <div className="flex items-center gap-2">
              <Input value={f.q} maxLength={160} placeholder="What should I pack?" aria-label={`Question ${i + 1}`} onChange={(e) => setFaq(i, 'q', e.target.value)} className="min-w-0 flex-1" />
              <IconButton tone="danger" aria-label={`Remove question ${i + 1}`} onClick={() => setField('faqs', faqs.filter((_, j) => j !== i))}><Trash2 size={15} /></IconButton>
            </div>
            <Textarea rows={2} value={f.a} maxLength={800} placeholder="The answer" aria-label={`Answer ${i + 1}`} onChange={(e) => setFaq(i, 'a', e.target.value)} className="min-h-[72px] resize-none" />
          </div>
        ))}
        {faqs.length < 20 && <Button type="button" variant="soft" className="w-full" onClick={() => setField('faqs', [...faqs, { q: '', a: '' }])}><Plus size={16} /> Add a question</Button>}
      </div>
    </>
  )
}

export default InclusionsSection
