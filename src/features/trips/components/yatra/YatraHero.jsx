import { fromPrice, hasTiers } from '../../lib/tiers'
import { useMemo } from 'react'
import { ArrowRight, Compass, Settings } from 'lucide-react'
import { Button } from '../../../../components/ui'
import { useCountdown } from '../../../landing/hooks/useCountdown'
import Photo from '../Photo'
import { formatDateRange, inr, plural } from '../../lib/format'
import { surfaceFor } from '../../lib/locations'

const startOf = (trip) => (trip?.startDate ? Date.parse(`${trip.startDate}T06:00:00+05:30`) : null)

const TILES = ['bg-saffron-100', 'bg-blush', 'bg-sage', 'bg-marigold-light/55']

const Digit = ({ value, label }) => (
  <div className="flex-1 rounded-2xl bg-navy-100/70 px-2 py-3 text-center sm:px-4 sm:py-4">
    <div className="text-[clamp(1.6rem,4vw,2.6rem)] font-semibold leading-none tabular-nums tracking-tight text-navy">{String(value).padStart(2, '0')}</div>
    <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</div>
  </div>
)

const Countdown = ({ target }) => {
  const c = useCountdown(target)
  if (!c || c.done) return null
  return (
    <div className="flex max-w-md items-stretch gap-2 sm:gap-3" role="timer" aria-label="Time until departure">
      <Digit value={c.days} label="Days" />
      <Digit value={c.hours} label="Hours" />
      <Digit value={c.minutes} label="Min" />
      <Digit value={c.seconds} label="Sec" />
    </div>
  )
}

/**
 * Top of the Yatras page. A photo-led hero: the next departure's picture fills the card, a white panel carries the
 * destination and live countdown, and a boarding pass floats over the corner to reserve a seat. Stats sit below.
 */
const YatraHero = ({ featured, seatsLeft, stats, isStaff, onManage, onOpen }) => {
  const href = featured?.slug ? `/trip/${encodeURIComponent(featured.slug)}` : undefined
  const target = useMemo(() => startOf(featured), [featured])
  const full = featured ? (featured.location || featured.title || '') : ''
  const [city, ...rest] = full.split(',')
  const region = rest.join(',').trim()

  const statRow = (
    <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s, i) => (
        <div key={s.label} className={`rounded-3xl px-5 py-4 ${TILES[i % TILES.length]}`}>
          <dd className="text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-none tabular-nums tracking-tight text-ink">{s.value}</dd>
          <dt className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{s.label}</dt>
        </div>
      ))}
    </dl>
  )

  if (!featured) {
    return (
      <section data-reveal>
        <div className="rounded-[2rem] bg-sage p-8 sm:p-12 lg:p-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-saffron-dark"><Compass size={14} aria-hidden="true" /> Yatras &amp; pilgrimages</p>
          <h1 className="mt-6 max-w-2xl text-[clamp(2.4rem,5.4vw,4.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">Walk the holy places <span className="text-navy">with friends.</span></h1>
          <p className="mt-5 max-w-lg text-[17px] leading-[1.75] text-ink-soft">The next yatra is being planned. Dates and places are announced here first.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><a href="#yatras">See all yatras <ArrowRight size={18} aria-hidden="true" /></a></Button>
            {isStaff && <Button size="lg" variant="secondary" onClick={onManage}><Settings size={17} aria-hidden="true" /> Manage trips</Button>}
          </div>
        </div>
        {statRow}
      </section>
    )
  }

  const hasOffer = Number(featured.originalPrice) > Number(featured.price)
  const seats = typeof seatsLeft === 'number' ? (seatsLeft === 0 ? 'Fully booked' : `${plural(seatsLeft, 'seat')} left`) : 'Open seating'
  return (
    <section data-reveal>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col rounded-[2.25rem] border border-line bg-white p-6 sm:p-9 lg:col-span-5">
          <p className="inline-flex w-fit items-center gap-2 rounded-full bg-saffron-100 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-saffron-dark">
            <Compass size={14} aria-hidden="true" /> Next departure
          </p>
          <h1 className="mt-6">
            <span className="block text-[13px] font-semibold uppercase tracking-[0.16em] text-ink-muted">Next stop</span>
            <span className="user-text mt-1 block text-[clamp(2.6rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ink">{city}</span>
            {region && <span className="user-text mt-3 inline-block rounded-full bg-navy px-4 py-1.5 text-[14px] font-semibold text-white">{region}</span>}
          </h1>
          <p className="mt-4 text-[15.5px] text-ink-soft">{formatDateRange(featured.startDate, featured.endDate)}{featured.durationLabel ? ` · ${featured.durationLabel}` : ''}</p>
          <div className="mt-7"><Countdown target={target} /></div>
          <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
            <Button asChild size="lg"><a href="#yatras">See all yatras <ArrowRight size={18} aria-hidden="true" /></a></Button>
            {isStaff && <Button size="lg" variant="secondary" onClick={onManage}><Settings size={17} aria-hidden="true" /> Manage trips</Button>}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2.25rem] bg-sand lg:col-span-7">
          <Photo
            src={featured.coverImage}
            alt={featured.title ? `${featured.title} poster` : ''}
            tone={surfaceFor(featured.slug || featured.id)}
            icon={<Compass size={44} strokeWidth={1.5} />}
            className="h-[460px] w-full sm:h-[520px] lg:h-full lg:min-h-[580px]"
            eager
          />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold text-ink shadow-premium-sm sm:left-6 sm:top-6">
            <Compass size={14} className="text-navy" aria-hidden="true" /> FOLK Yatra
          </span>
          <div className="absolute inset-x-3 bottom-3 flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-premium-xl sm:inset-x-5 sm:bottom-5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <span className="user-text max-w-[40%] truncate">{featured.departFrom || 'Vizag'}</span><ArrowRight size={15} className="text-navy" aria-hidden="true" /><span className="user-text truncate">{city}</span>
              </p>
              <p className="mt-0.5 text-[13px] text-ink-muted">{seats} · {featured.durationLabel || 'Pilgrimage'}</p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              {Number(featured.price) > 0 ? (
                <p className="text-right">
                  <span className="block text-[22px] font-semibold leading-none tracking-tight text-ink">{hasTiers(featured) && <span className="mr-1 text-[13px] font-medium text-ink-muted">From</span>}{inr(fromPrice(featured))}</span>
                  <span className="text-[12px] text-ink-muted">{hasOffer && <s className="mr-1">{inr(featured.originalPrice)}</s>}per person</span>
                </p>
              ) : <p className="text-[15px] font-semibold text-emerald-700">Free / by seva</p>}
              <Button asChild size="lg">
                <a href={href} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(featured.slug) }}>Reserve <ArrowRight size={17} aria-hidden="true" /></a>
              </Button>
            </div>
          </div>
        </div>
      </div>
      {statRow}
    </section>
  )
}

export default YatraHero
