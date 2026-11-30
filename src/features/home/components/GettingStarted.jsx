import React, { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Card } from '../../../components/ui'
import { cn } from '../../../lib/utils'

const storageKey = (uid) => `folk:getting-started:${uid || 'guest'}`
const wasHidden = (key) => { try { return localStorage.getItem(key) === '1' } catch { return false } }
const remember = (key) => { try { localStorage.setItem(key, '1') } catch { /* private mode: it just shows again next visit */ } }

const Step = ({ done, title, hint, onGo }) => (
  <li>
    <button
      type="button"
      onClick={onGo}
      disabled={done}
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors sm:p-4',
        done ? 'border-leaf/20 bg-leaf-50' : 'border-line bg-white hover:border-navy/30',
      )}
    >
      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2', done ? 'border-leaf bg-leaf text-white' : 'border-line text-transparent')}>
        <Check size={16} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-[15px] font-semibold leading-snug', done ? 'text-ink-muted line-through' : 'text-ink')}>{title}</span>
        {!done && <span className="mt-0.5 block text-[13px] leading-snug text-ink-muted">{hint}</span>}
      </span>
      {!done && <ArrowRight size={18} className="shrink-0 text-navy" aria-hidden="true" />}
    </button>
  </li>
)

/**
 * A short "start here" list for new members. It ticks itself off from what the
 * member has really done, goes away when everything is done, and can be hidden.
 */
const GettingStarted = ({ uid, steps }) => {
  const key = storageKey(uid)
  const [hidden, setHidden] = useState(() => wasHidden(key))
  const open = steps.filter((s) => s.show !== false)
  const left = open.filter((s) => !s.done).length
  if (hidden || open.length === 0 || left === 0) return null
  const hide = () => { remember(key); setHidden(true) }

  return (
    <Card data-reveal className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="kicker">Start here</p>
          <h2 className="mt-1 font-display text-[20px] font-semibold leading-snug text-ink sm:text-[22px]">{left === 1 ? 'One last step' : `${left} quick steps to get going`}</h2>
        </div>
        <button type="button" onClick={hide} className="inline-flex min-h-[44px] shrink-0 items-center rounded-full px-3 text-[13px] font-semibold text-ink-muted hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">Hide</button>
      </div>
      <ul className="space-y-2.5">
        {open.map((s) => <Step key={s.id} done={s.done} title={s.title} hint={s.hint} onGo={s.onGo} />)}
      </ul>
    </Card>
  )
}

export default GettingStarted
