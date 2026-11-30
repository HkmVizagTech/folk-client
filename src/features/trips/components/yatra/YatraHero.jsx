import { useMemo } from 'react'
import { ArrowRight, Compass, Settings } from 'lucide-react'
import { Button } from '../../../../components/ui'
import { useCountdown } from '../../../landing/hooks/useCountdown'
import Photo from '../Photo'
import BoardingPass from './BoardingPass'
import { formatDateRange } from '../../lib/format'
import { surfaceFor } from '../../lib/locations'

const startOf = (trip) => (trip?.startDate ? Date.parse(`${trip.startDate}T06:00:00+05:30`) : null)

const Digit = ({ value, label }) => (
  <div className="text-center">
    <div className="text-[clamp(2rem,4.4vw,3.2rem)] font-semibold leading-none tabular-nums tracking-tight text-ink">{String(value).padStart(2, '0')}</div>
    <div className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-muted">{label}</div>
  </div>
)

const Countdown = ({ target }) => {
  const c = useCountdown(target)
  if (!c || c.done) return null
  return (
    <div className="flex items-start gap-3 sm:gap-5" role="timer" aria-label="Time until departure">
      <Digit value={c.days} label="Days" />
      <span className="pt-1 text-[clamp(1.6rem,3.6vw,2.6rem)] font-light text-ink/25" aria-hidden="true">:</span>
      <Digit value={c.hours} label="Hours" />
      <span className="pt-1 text-[clamp(1.6rem,3.6vw,2.6rem)] font-light text-ink/25" aria-hidden="true">:</span>
      <Digit value={c.minutes} label="Min" />
      <span className="pt-1 text-[clamp(1.6rem,3.6vw,2.6rem)] font-light text-ink/25" aria-hidden="true">:</span>
      <Digit value={c.seconds} label="Sec" />
    </div>
  )
}

/**
 * Top of the Yatras page. The next departure leads: its destination set large,
 * a live countdown, the poster, and a boarding pass to reserve a seat.
 */
const YatraHero = ({ featured, seatsLeft, stats, isStaff, onManage, onOpen }) => {
  const href = featured?.slug ? `/trip/${encodeURIComponent(featured.slug)}` : undefined
  const target = useMemo(() => startOf(featured), [featured])
  const destination = featured ? (featured.location || featured.title) : null

  return (
    <section data-reveal className="hero-light relative overflow-hidden rounded-[2rem] border border-line">
      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-14">
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-saffron/25 bg-white px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-saffron-dark">
            <Compass size={14} aria-hidden="true" /> {featured ? 'Next departure' : 'Yatras & pilgrimages'}
          </p>

          {featured ? (
            <>
              <h1 className="mt-6 text-[15px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Next stop
                <span className="user-text mt-2 block text-[clamp(2.8rem,7.6vw,6rem)] font-semibold normal-case leading-[0.98] tracking-[-0.035em] text-navy">{destination}</span>
              </h1>
              <p className="mt-4 text-[17px] text-ink-muted">{formatDateRange(featured.startDate, featured.endDate)}{featured.durationLabel ? ` · ${featured.durationLabel}` : ''}</p>
              <div className="mt-8"><Countdown target={target} /></div>
            </>
          ) : (
            <>
              <h1 className="mt-6 text-[clamp(2.4rem,5.4vw,4.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                Walk the holy places <span className="text-navy">with friends.</span>
              </h1>
              <p className="mt-5 max-w-lg text-[17px] leading-[1.75] text-ink-muted">The next yatra is being planned. Dates and places are announced here first.</p>
            </>
          )}

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><a href="#yatras">See all yatras <ArrowRight size={18} aria-hidden="true" /></a></Button>
            {isStaff && <Button size="lg" variant="secondary" onClick={onManage}><Settings size={17} aria-hidden="true" /> Manage trips</Button>}
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-ink/10 pt-7 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="text-[clamp(1.3rem,2.6vw,1.9rem)] font-semibold leading-none tabular-nums tracking-tight text-ink">{s.value}</dd>
                <dt className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted sm:text-[11.5px]">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6">
          {featured ? (
            <div className="mx-auto max-w-[560px] lg:ml-auto">
              <Photo
                src={featured.coverImage}
                alt={featured.title ? `${featured.title} poster` : ''}
                tone={surfaceFor(featured.slug || featured.id)}
                icon={<Compass size={44} strokeWidth={1.5} />}
                className="aspect-[3/2] w-full rounded-3xl shadow-premium-xl"
                eager
              />
              <div className="relative z-10 mt-4">
                <BoardingPass trip={featured} seatsLeft={seatsLeft} href={href} onOpen={onOpen} />
              </div>
            </div>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white/70 p-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand text-navy"><Compass size={26} aria-hidden="true" /></span>
              <h2 className="mt-4 text-[20px] font-semibold text-ink">Nothing is boarding yet</h2>
              <p className="mt-2 max-w-xs text-[14.5px] text-ink-muted">Check back soon for the next pilgrimage.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default YatraHero
