import { TIERS } from '../../../lib/access/modules';
import { findNavItem } from '../../../components/layout/navConfig';

const COPY = {
  sadhana: 'Daily japa rounds, streaks and scores',
  events: 'Upcoming events, the calendar and RSVPs',
  seva: 'Volunteer opportunities and sign-ups',
  courses: 'Study courses, sessions and progress',
  trips: 'Yatras: pilgrimages and weekend trips',
  hostels: 'Residency and hostel information',
  accommodation: 'Request and track a stay',
  donate: 'Offer donations online',
};

export const moduleInfo = (id) => ({
  id,
  tier: TIERS[id],
  label: findNavItem(id)?.label || id,
  icon: findNavItem(id)?.icon,
  description: COPY[id] || '',
});

export const DEFAULT_IDS = Object.keys(TIERS).filter((id) => TIERS[id] === 'default');
export const GRANTABLE_IDS = Object.keys(TIERS).filter((id) => TIERS[id] === 'grantable');

export const PRESETS = [
  { key: 'standard', label: 'Standard', modules: DEFAULT_IDS },
  { key: 'extended', label: 'Standard + yatras & courses', modules: [...DEFAULT_IDS, 'trips', 'courses'] },
  { key: 'full', label: 'Everything', modules: [...DEFAULT_IDS, ...GRANTABLE_IDS] },
  { key: 'minimal', label: 'Minimal', modules: [] },
];
