import React from 'react'
import { CalendarDays, Compass, ExternalLink } from 'lucide-react'
import { Page, PageHeader } from '../../components/common'
import { Tabs } from '../../components/ui'
import { PROGRAMS, GALLERY_TILES, STAY_INFO, ICONS } from '../landing/lib/content'
import { YATRA_COPY } from '../trips/lib/copy'
import SectionEditor from './SectionEditor'

const iconKey = (Icon) => Object.keys(ICONS).find((k) => ICONS[k] === Icon) || ''
const D_PROGRAMS = { headline: 'Something for every', accent: 'week of the year.', body: 'From a weekly class to a pilgrimage, there is always a way in, and always someone to go with.',
  items: PROGRAMS.map((p) => ({ title: p.title, meta: p.meta, description: p.description, icon: iconKey(p.Icon), active: true })) }
const D_GALLERY = { headline: 'Moments that bring', accent: 'the club together.', body: 'Festivals, youth sessions, seva shifts and the long road trips in between: a look at what an ordinary year at FOLK Vizag looks like.',
  items: GALLERY_TILES.map((t) => ({ title: t.title, caption: t.caption, active: true })) }
const D_RESIDENCY = { eyebrow: 'Accommodation', headline: 'Stay close to', accent: 'the practice.',
  body: 'Visiting for a festival, a camp or a weekend of seva? Members can request a temple stay in a couple of taps and track the approval in the app.',
  cardTitle: 'A simple room, a full morning program.', cardBody: 'Check rooms, facilities and availability, then send your request. Approvals come straight back to your phone.', ctaLabel: 'Request accommodation',
  cards: STAY_INFO.map((c) => ({ title: c.title, description: c.description, icon: iconKey(c.Icon), active: true })) }

const D_YATRAS = { ...YATRA_COPY, items: YATRA_COPY.items.map((s) => ({ ...s, active: true })) }

const Shortcut = ({ icon: Icon, title, body, onClick }) => (
  <button type="button" onClick={onClick} className="flex w-full items-center gap-4 rounded-3xl bg-saffron-100 p-5 text-left transition-transform hover:-translate-y-0.5">
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-saffron-dark"><Icon size={22} aria-hidden="true" /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-display text-[17px] font-semibold text-ink">{title}</span>
      <span className="block text-[14px] text-ink-muted">{body}</span>
    </span>
    <ExternalLink size={18} className="shrink-0 text-ink-muted" aria-hidden="true" />
  </button>
)

/** Super admin only: edit what the public Programs, Gallery and Residency pages say, plus quick links to Events and Yatras. */
const SiteContentPage = ({ setActiveTab }) => (
  <Page width="max-w-4xl" className="pb-10">
    <PageHeader
      kicker="Website"
      title="Website content"
      description="Change what visitors see on the public Programs, Gallery and Residency pages. Edits go live as soon as you save."
    />
    <div className="mb-8 grid gap-4 sm:grid-cols-2">
      <Shortcut icon={CalendarDays} title="Events" body="Add, edit or cancel events. They appear on the Events page." onClick={() => setActiveTab('calendar')} />
      <Shortcut icon={Compass} title="Yatras" body="Create and manage yatras. They appear on the Yatras page." onClick={() => setActiveTab('trips-admin')} />
    </div>
    <Tabs defaultValue="programs">
      <Tabs.List>
        <Tabs.Trigger value="programs">Programs</Tabs.Trigger>
        <Tabs.Trigger value="gallery">Gallery</Tabs.Trigger>
        <Tabs.Trigger value="residency">Residency</Tabs.Trigger>
        <Tabs.Trigger value="yatras">Yatras page</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="programs">
        <SectionEditor id="programs" heading="Programs page" defaults={D_PROGRAMS} items={{ key: 'items', keys: ['meta', 'description', 'icon', 'image'], noun: 'program', max: 12, fields: { meta: true, icon: true, image: true, text: 'description' } }} />
      </Tabs.Panel>
      <Tabs.Panel value="gallery">
        <SectionEditor id="gallery" heading="Gallery page" defaults={D_GALLERY} items={{ key: 'items', keys: ['caption', 'image'], noun: 'photo', max: 30, fields: { image: true, text: 'caption' } }} />
      </Tabs.Panel>
      <Tabs.Panel value="residency">
        <SectionEditor id="residency" heading="Residency page" defaults={D_RESIDENCY} extra={{ eyebrow: true, feature: true }} items={{ key: 'cards', keys: ['description', 'icon'], noun: 'info card', max: 8, fields: { icon: true, text: 'description' } }} />
      </Tabs.Panel>
      <Tabs.Panel value="yatras">
        <SectionEditor
          id="yatras" heading="Yatras page wording (the upcoming list heading)" defaults={D_YATRAS}
          extra={{ more: [
            { key: 'stepsTitle', label: '"How it works" title', max: 100 },
            { key: 'pastTitle', label: 'Past journeys title', max: 100 },
            { key: 'pastBody', label: 'Past journeys text', max: 400, area: true },
            { key: 'ctaTitle', label: 'Group yatra card title', max: 120 },
            { key: 'ctaBody', label: 'Group yatra card text', max: 400, area: true },
            { key: 'ctaLabel', label: 'Group yatra button label', max: 40 },
          ] }}
          items={{ key: 'items', keys: ['description'], noun: 'step', max: 8, fields: { text: 'description' } }}
        />
        <p className="mt-3 text-[13px] text-ink-muted">Yatra names, prices, photos, places and dates are edited per yatra under Yatras.</p>
      </Tabs.Panel>
    </Tabs>
  </Page>
)

export default SiteContentPage
