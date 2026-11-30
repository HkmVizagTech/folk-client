import { Compass } from 'lucide-react'
import Photo from '../Photo'
import { formatDateRange } from '../../lib/format'
import { surfaceFor } from '../../lib/locations'

/** Yatras that have already happened, kept as a memory wall. */
const PastJourneys = ({ trips, onOpen }) => {
  if (!trips.length) return null
  return (
    <section data-reveal className="mt-20" aria-labelledby="past-title">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Memories</p>
      <h2 id="past-title" className="mt-1.5 text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-tight tracking-tight text-ink">Past journeys</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {trips.slice(0, 8).map((t) => (
          <li key={t.id}>
            <a
              href={t.slug ? `/trip/${encodeURIComponent(t.slug)}` : undefined}
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(t.slug) }}
              className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              <Photo
                src={t.coverImage}
                alt=""
                tone={surfaceFor(t.slug || t.id)}
                icon={<Compass size={34} strokeWidth={1.4} />}
                className="aspect-[4/3] w-full rounded-2xl"
                imgClassName="group-hover:scale-105"
              />
              <h3 className="user-text mt-3 text-[16px] font-semibold leading-snug text-ink group-hover:text-navy">{t.title}</h3>
              <p className="mt-0.5 text-[13px] text-ink-muted">{formatDateRange(t.startDate, t.endDate)}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PastJourneys
