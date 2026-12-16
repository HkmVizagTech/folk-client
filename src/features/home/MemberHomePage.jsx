import React, { useState } from 'react'
import { Page } from '../../components/common'
import { greeting } from '../../lib/dates'
import { STAGES, stageLabel } from '../../content/journey'
import { useHomeData } from './hooks/useHomeData'
import { firstName } from './lib/format'
import HomeHero from './components/HomeHero'
import StatStrip from './components/StatStrip'
import NextProgramCard from './components/NextProgramCard'
import GuideCard from './components/GuideCard'
import JourneyCard from './components/JourneyCard'
import CheckInCard from './components/CheckInCard'
import YatrasCard from './components/YatrasCard'
import WeeklyCard from './components/WeeklyCard'
import GettingStarted from './components/GettingStarted'
import MyQrModal from './components/MyQrModal'

const MemberHomePage = ({ setActiveTab }) => {
  const d = useHomeData()
  const go = (tab) => () => setActiveTab(tab)
  const [qrOpen, setQrOpen] = useState(false)

  return (
    <Page className="space-y-5 sm:space-y-6">
      <HomeHero
        greeting={greeting()}
        name={firstName(d.user)}
        stageName={stageLabel(d.stage)}
        verse={d.verse}
        rounds={d.rounds}
        target={d.target}
        done={d.done}
        streak={d.streak}
        loading={d.logLoading}
        hasLog={!!d.log}
        onLog={go('sadhana')}
        onQR={() => setQrOpen(true)}
      />
      <GettingStarted
        uid={d.user?.uid}
        steps={[
          { id: 'japa', title: 'Set your daily japa goal', hint: 'Pick how many rounds you will chant each day.', done: !!d.log || !!d.user?.longestStreak || !!d.user?.sadhanaTarget, onGo: go('sadhana') },
          { id: 'event', title: 'Tell us you are coming to the next event', hint: 'One tap on the Events page.', done: d.going, show: !!d.next, onGo: go('events') },
          { id: 'profile', title: 'Add a few details about yourself', hint: 'So your guide can get to know you.', done: !!(d.user?.city || d.user?.occupation || d.user?.qualification), onGo: go('profile') },
        ]}
      />
      <StatStrip
        streak={d.streak}
        longest={d.user?.longestStreak || 0}
        rounds={d.rounds}
        target={d.target}
        yatras={d.activeTrips.length}
        stageStep={d.stageIdx + 1}
        stageTotal={STAGES.length}
      />
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
        <NextProgramCard event={d.next} going={d.going} loading={d.eventsLoading} onAll={go('events')} onRsvp={go('events')} />
        <WeeklyCard onAll={go('schedule')} />
        <GuideCard name={d.user?.guideName} phone={d.user?.guidePhone} />
        <JourneyCard stages={STAGES} stageIdx={d.stageIdx} />
        <CheckInCard onOpen={() => setQrOpen(true)} />
        <YatrasCard trips={d.activeTrips} loading={d.tripsLoading} onBrowse={go('trips')} />
      </div>
      <MyQrModal open={qrOpen} onClose={() => setQrOpen(false)} user={d.user} />
    </Page>
  )
}

export default MemberHomePage
