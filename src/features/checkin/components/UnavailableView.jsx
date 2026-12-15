import React from 'react'
import { CalendarOff, CalendarX2, Clock3, QrCode, PauseCircle, Hourglass } from 'lucide-react'
import { Button } from '../../../components/ui'
import Panel from './Panel'
import ClassCard from './ClassCard'
import { dayLabel, timeLabel } from '../lib/format'

/** Every "not now" answer the server can give, in plain words, always ending with when the next class is. */
const UnavailableView = ({ ctx, onRefresh }) => {
  const tz = ctx.residency?.timezone
  const next = ctx.nextClass
  const nextCard = next && <div className="mt-4"><ClassCard cls={next} tz={tz} label="Next class" /></div>
  const when = (iso) => `${dayLabel(iso, tz)}, ${timeLabel(iso, tz)}`

  switch (ctx.state) {
    case 'NOT_FOUND':
      return <Panel icon={QrCode} tone="saffron" title="This QR code is not active"><p className="text-center text-[14px] text-ink-muted">Please ask a volunteer at the residency for help.</p></Panel>
    case 'REPLACED':
      return <Panel icon={QrCode} tone="saffron" title="This QR code was replaced"><p className="text-center text-[14px] text-ink-muted">Please scan the new QR code at the residency, or ask a volunteer for help.</p></Panel>
    case 'PAUSED':
      return <Panel icon={PauseCircle} tone="saffron" title="Attendance is paused"><p className="text-center text-[14px] text-ink-muted">This residency is not taking attendance right now.</p>{nextCard}</Panel>
    case 'CANCELLED':
      return (
        <Panel icon={CalendarX2} tone="saffron" title="Today's class is cancelled">
          {ctx.note && <p className="rounded-xl bg-paper px-4 py-3 text-center text-[14px] text-ink-soft">{ctx.note}</p>}
          {nextCard}
        </Panel>
      )
    case 'NOT_OPEN_YET':
      return (
        <Panel icon={Hourglass} tone="saffron" title="Check-in opens soon">
          <p className="mb-4 text-center text-[14px] text-ink-muted">You can mark your attendance from {ctx.opensAt ? timeLabel(ctx.opensAt, tz) : 'a little before class'}.</p>
          <ClassCard cls={ctx.session} tz={tz} />
          <Button variant="secondary" className="mt-4 w-full" onClick={onRefresh}>Check again</Button>
        </Panel>
      )
    case 'CLOSED':
      return (
        <Panel icon={Clock3} tone="saffron" title="Check-in has closed">
          <p className="text-center text-[14px] text-ink-muted">Attendance for today&apos;s class closed at {ctx.closesAt ? timeLabel(ctx.closesAt, tz) : 'the end of the window'}. Please speak to a volunteer if you were here.</p>
          {nextCard}
        </Panel>
      )
    default:
      return (
        <Panel icon={CalendarOff} tone="saffron" title="No FOLK class today">
          <p className="text-center text-[14px] text-ink-muted">{next ? `We'll see you on ${when(next.startsAt)}.` : 'The next class has not been scheduled yet.'}</p>
          {nextCard}
        </Panel>
      )
  }
}

export default UnavailableView
