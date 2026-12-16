import { useMemo } from 'react'
import { Camera, Compass, Users } from 'lucide-react'
import { formatDateRange } from '../../lib/format'
const TILES = ['bg-saffron-100', 'bg-blush', 'bg-sage', 'bg-sand']

const images = (t) => [t.coverImage, ...(Array.isArray(t.gallery) ? t.gallery : [])].filter((u) => typeof u === 'string' && u.trim())

/**
 * Yatras that have already happened, kept as a memory wall: each journey with its cover, dates, how many joined and
 * how many photos the team uploaded, then a Pinterest-style wall of those photos. Every tile opens that yatra.
 */
const PastJourneys = ({ trips, onOpen, copy }) => {
  const wall = useMemo(() => trips.slice(0, 8).flatMap((t) => images(t).slice(1).map((src) => ({ src, trip: t }))).slice(0, 18), [trips])
  if (!trips.length) return null

  const go = (t) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    onOpen(t.slug)
  }
  const href = (t) => (t.slug ? `/trip/${encodeURIComponent(t.slug)}` : undefined)

  return (
    <section data-reveal className="mt-20" aria-labelledby="past-title">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Memories</p>
      <h2 id="past-title" className="mt-1.5 text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-tight tracking-tight text-ink">{copy.pastTitle}</h2>
      <p className="mt-2 max-w-2xl text-[15px] text-ink-muted">{copy.pastBody}</p>

      <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
        {trips.slice(0, 9).map((t, i) => {
          const count = images(t).length
          const tile = TILES[i % TILES.length]
          return (
            <li key={t.id}>
              <a href={href(t)} onClick={go(t)} className={`group block overflow-hidden rounded-[2rem] p-2.5 outline-none transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-navy ${tile}`}>
                <div className="relative overflow-hidden rounded-[1.5rem] bg-white">
                  {t.coverImage ? (
                    <img src={t.coverImage} alt="" loading="lazy" decoding="async" className="block h-auto w-full" />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center text-saffron-dark/50"><Compass size={34} strokeWidth={1.4} aria-hidden="true" /></div>
                  )}
                  {count > 1 && (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-ink shadow-sm">
                      <Camera size={13} aria-hidden="true" /> {count} photos
                    </span>
                  )}
                </div>
                <div className="px-3 pb-3 pt-4">
                  <h3 className="user-text text-[17px] font-semibold leading-snug text-ink">{t.title}</h3>
                  <p className="user-text mt-1 text-[13px] text-ink-soft">{formatDateRange(t.startDate, t.endDate)}{t.location ? ` · ${t.location}` : ''}</p>
                  {Number(t.seatsTaken) > 0 && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-saffron-dark">
                      <Users size={13} aria-hidden="true" /> {t.seatsTaken} joined
                    </p>
                  )}
                </div>
              </a>
            </li>
          )
        })}
      </ul>

      {wall.length > 0 && (
        <div className="mt-10">
          <h3 className="text-[15px] font-semibold text-ink">From the road</h3>
          <div className="mt-4 columns-2 gap-3 sm:columns-3 lg:columns-4 [&>*]:mb-3 [&>*]:break-inside-avoid">
            {wall.map((w, i) => (
              <a key={w.src + i} href={href(w.trip)} onClick={go(w.trip)} aria-label={`Photos from ${w.trip.title}`} className="group relative block overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-navy">
                <img src={w.src} alt="" loading="lazy" decoding="async" className="w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-ink/60 px-3 py-2 text-[12px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">{w.trip.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default PastJourneys
