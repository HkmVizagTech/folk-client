import { CalendarRange, Camera, History, Users } from 'lucide-react'
import Photo from '../../trips/components/Photo'
import { formatDateRange, plural } from '../../trips/lib/format'
import { surfaceFor } from '../../trips/lib/locations'
import { placeOf } from '../lib/editions'
import { SectionHeading } from './DetailSection'

const TONES = ['bg-saffron-100', 'bg-blush', 'bg-sage', 'bg-marigold-light/55']

const Stat = ({ icon: Icon, value, label, tone }) => (
  <div className={`flex items-center gap-3.5 rounded-3xl p-4 sm:p-5 ${tone}`}>
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-navy"><Icon size={18} aria-hidden="true" /></span>
    <div>
      <p className="text-[24px] font-semibold leading-none tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/60">{label}</p>
    </div>
  </div>
)

const EditionCard = ({ edition, current, onOpen }) => {
  const Tag = current ? 'div' : 'button'
  return (
    <Tag
      {...(current ? {} : { type: 'button', onClick: () => onOpen(edition.slug) })}
      className={`group block w-full min-w-0 overflow-hidden rounded-3xl border bg-white text-left transition-shadow ${current ? 'border-navy ring-2 ring-navy' : 'border-line hover:shadow-premium-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy'}`}
    >
      <Photo
        src={edition.coverImage} alt={edition.title ? `${edition.title} cover` : ''} tone={surfaceFor(edition.slug || edition.id)}
        className="aspect-[4/3] w-full" imgClassName="group-hover:scale-105"
      >
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-ink shadow-premium-sm">{edition.year || 'Edition'}</span>
        {current && <span className="absolute right-3 top-3 rounded-full bg-navy px-3 py-1 text-[12px] font-semibold text-white">You are here</span>}
      </Photo>
      <div className="user-text-box p-4 sm:p-5">
        <p className="user-text line-clamp-2 text-[16px] font-semibold leading-snug text-ink">{edition.title}</p>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-muted"><CalendarRange size={13} aria-hidden="true" /> {formatDateRange(edition.startDate, edition.endDate)}</p>
        <p className="mt-2.5 text-[13px] font-semibold text-ink-soft">
          {edition.done
            ? (Number(edition.seatsTaken) > 0 ? `${plural(Number(edition.seatsTaken), 'traveller')} joined` : 'Completed')
            : 'Upcoming · seats open'}
        </p>
      </div>
    </Tag>
  )
}

/** Every run of this yatra: how often we have gone, who came, and the photographs from each. */
const EditionsSection = ({ trip, history, onOpen }) => {
  const { editions, timesGone, travellers, photos } = history
  if (editions.length < 2) return null
  const place = placeOf(trip)
  const upcoming = editions.filter((e) => !e.done).length
  return (
    <section id="editions" data-reveal className="user-text-box scroll-mt-28 border-t border-line pt-10 sm:pt-14">
      <SectionHeading
        icon={History} kicker="Our journeys here"
        title={trip.editionsTitle || `${place}, through the years`}
        description={trip.editionsIntro || (upcoming > 0 ? 'Every run of this yatra so far, and the next one coming up. Open any year to see its photos.' : 'Every run of this yatra so far. Open any year to see its photos.')}
      />
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat icon={History} value={timesGone} label={timesGone === 1 ? 'Time we went' : 'Times we went'} tone={TONES[0]} />
        <Stat icon={Users} value={travellers > 0 ? travellers : '—'} label="Travellers so far" tone={TONES[1]} />
        <Stat icon={Camera} value={photos.length || '—'} label="Photos from the road" tone={TONES[2]} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {editions.map((e) => <EditionCard key={e.id} edition={e} current={e.id === trip.id} onOpen={onOpen} />)}
      </div>

      {photos.length > 1 && (
        <div className="mt-6">
          <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.16em] text-ink-muted">From earlier yatras</p>
          <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
            {photos.slice(0, 8).map((p, i) => (
              <button
                key={p.src} type="button" onClick={() => p.edition.id !== trip.id && onOpen(p.edition.slug)} aria-label={`Photo from ${p.edition.year || 'an earlier'} yatra`}
                className="group mb-3 block w-full break-inside-avoid overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              >
                <Photo
                  src={p.src} alt="" tone={surfaceFor(p.src)} className={`w-full ${['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[5/4]'][i % 4]}`} imgClassName="group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default EditionsSection
