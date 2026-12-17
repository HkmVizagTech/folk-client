import React from 'react'
import { Plus, Calendar, Heart, Building2, Bus, BarChart3, HeartHandshake } from 'lucide-react'
import { Section } from '../../../components/common'
import { requestOpen } from '../../../lib/openOnce'

const ADMIN_ACTIONS = [
  { label: 'Add member', icon: Plus, tab: 'devotees', open: 'member' },
  { label: 'New event', icon: Calendar, tab: 'events', open: 'event' },
  { label: 'Residencies', icon: Building2, tab: 'residencies' },
  { label: 'Manage yatras', icon: Bus, tab: 'trips-admin' },
  { label: 'Manage seva', icon: Heart, tab: 'seva' },
  { label: 'Reports', icon: BarChart3, tab: 'reports' },
]
const GUIDE_ACTIONS = [
  { label: 'My members', icon: HeartHandshake, tab: 'my-members' },
  { label: 'Add member', icon: Plus, tab: 'devotees', open: 'member' },
  { label: 'New event', icon: Calendar, tab: 'events', open: 'event' },
  { label: 'Reports', icon: BarChart3, tab: 'reports' },
]

const QuickActions = ({ onNavigate, role }) => {
  const ACTIONS = role === 'admin' ? ADMIN_ACTIONS : GUIDE_ACTIONS
  return (
  <Section title="Quick actions">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {ACTIONS.map(({ label, icon: Icon, tab, open }) => (
        <button
          key={tab}
          type="button"
          onClick={() => { if (open) requestOpen(open); onNavigate(tab) }}
          className="group flex min-h-[56px] flex-col items-start gap-2.5 rounded-2xl border border-line/80 bg-white p-3.5 text-left text-[14px] sm:flex-row sm:items-center sm:gap-3 sm:p-3 font-semibold text-ink shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-marigold/50 hover:shadow-premium-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-saffron-50 text-saffron-dark transition-colors group-hover:bg-saffron group-hover:text-ink">
            <Icon size={20} aria-hidden="true" />
          </span>
          <span className="min-w-0 leading-tight">{label}</span>
        </button>
      ))}
    </div>
  </Section>
)}

export default QuickActions
