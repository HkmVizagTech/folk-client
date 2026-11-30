import { useMemo } from 'react'
import { Page } from '../../components/common'
import { Skeleton } from '../../components/ui'
import { PublicLayout } from '../site'
import { useTripsData } from './hooks/useTripsData'
import YatraStyles from './components/YatraStyles'
import YatraHero from './components/yatra/YatraHero'
import PilgrimPath from './components/yatra/PilgrimPath'
import YatraFeature from './components/yatra/YatraFeature'
import YatraSteps from './components/yatra/YatraSteps'
import PastJourneys from './components/yatra/PastJourneys'
import CustomYatraCta from './components/CustomYatraCta'

/**
 * Yatras: a flagship page. Hero with the next departure, the holy places, each
 * upcoming yatra as a large editorial row, how booking works and past journeys.
 * Same page for signed-in members and public visitors (who get the site chrome).
 */
const TripsPage = ({ openTrip, setActiveTab, onLoginClick, isPublicView = false }) => {
  const data = useTripsData()
  const open = (slug) => openTrip?.(slug)

  const stats = useMemo(() => [
    { value: data.upcoming.length, label: 'Upcoming' },
    { value: data.completed.length, label: 'Completed' },
    { value: data.destinations.length || '—', label: 'Destinations' },
    { value: data.placeNames.length || '—', label: 'Holy places' },
  ], [data.upcoming.length, data.completed.length, data.destinations.length, data.placeNames.length])

  const featured = data.upcoming[0]

  const content = (
    <Page width="max-w-7xl" className="pb-12">
      <YatraStyles />
      <YatraHero
        featured={featured}
        seatsLeft={featured ? data.seatsLeftFor(featured) : null}
        stats={stats}
        isStaff={data.isStaff}
        onManage={() => setActiveTab?.('trips-admin')}
        onOpen={open}
      />

      <PilgrimPath names={data.placeNames} />

      <section id="yatras" className="scroll-mt-28 pt-16" aria-labelledby="upcoming-title">
        <div data-reveal className="mb-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-saffron-dark">Reserve a seat</p>
          <h2 id="upcoming-title" className="mt-1.5 text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-tight tracking-tight text-ink">Upcoming yatras</h2>
        </div>

        {data.loading ? (
          <div className="space-y-6" aria-busy="true">
            {[0, 1].map((i) => <Skeleton key={i} className="h-[420px] rounded-[2rem]" />)}
          </div>
        ) : data.upcoming.length > 0 ? (
          <div className="space-y-6 lg:space-y-10">
            {data.upcoming.map((trip, i) => (
              // On large screens each yatra slides over the previous one as you scroll.
              <div key={trip.id} className="lg:sticky" style={{ top: 96 + i * 22 }}>
                <YatraFeature trip={trip} seatsLeft={data.seatsLeftFor(trip)} flip={i % 2 === 1} onOpen={open} />
              </div>
            ))}
          </div>
        ) : (
          <div data-reveal className="rounded-[2rem] border border-dashed border-line bg-white px-6 py-16 text-center">
            <h3 className="text-[20px] font-semibold text-ink">No yatras are open right now</h3>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-ink-muted">New journeys are announced here first. Check back soon, or tell us where you would like to go.</p>
          </div>
        )}
      </section>

      <YatraSteps />
      <PastJourneys trips={data.completed} onOpen={open} />
      <CustomYatraCta />
    </Page>
  )

  if (isPublicView) {
    return (
      <PublicLayout path="/trips" onLoginClick={onLoginClick}>
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6 sm:pt-32 lg:px-8">{content}</div>
      </PublicLayout>
    )
  }
  return content
}

export default TripsPage
