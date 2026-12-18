import {
  Home, Flame, CalendarDays, HandHeart, Compass, Building2, BedDouble, Gift, UserRound,
  ShieldCheck, KeyRound, PanelsTopLeft, Users, QrCode, Map, Info, Images, Phone, HeartHandshake, GraduationCap, BarChart3, CalendarClock, Landmark, Wallet, Inbox, Activity, History,
} from 'lucide-react';

import { canAccess, isGuide, isResidencyOnlyGuide, residencyIdsOf, roleLabel as accessRoleLabel } from '../../lib/access/modules';

export { isGuide };

export const STAFF = ['admin', 'folks_head'];

// One source of truth for app navigation: the desktop sidebar, the mobile
// tab bar and its "More" sheet all read from here.
export const NAV_GROUPS = [
  {
    title: 'My FOLK',
    items: [
      { id: 'dashboard', label: 'Home', icon: Home, when: (user) => !STAFF.includes(user?.role) },
      { id: 'sadhana', label: 'Daily japa', icon: Flame },
      { id: 'events', label: 'Events', icon: CalendarDays },
      { id: 'schedule', label: 'Weekly schedule', icon: CalendarClock },
      // Only for members an admin has placed in a FOLK residency.
      { id: 'my-residency', label: 'My residency', icon: Landmark, when: (user) => residencyIdsOf(user).length > 0 },
      // Rent for residents; for everyone else, the residencies they can ask to join.
      { id: 'stay', label: 'Stay & rent', icon: Wallet, when: (user) => !STAFF.includes(user?.role) },
      { id: 'seva', label: 'Volunteer', icon: HandHeart },
      { id: 'courses', label: 'Courses', icon: GraduationCap },
      { id: 'trips', label: 'Yatras', icon: Compass },
      { id: 'hostels', label: 'Hostel', icon: Building2 },
      { id: 'accommodation', label: 'Temple stay', icon: BedDouble },
      { id: 'donate', label: 'Donate', icon: Gift },
      { id: 'profile', label: 'My profile', icon: UserRound },
    ],
  },
  {
    title: 'Team',
    items: [
      { id: 'my-members', label: 'My members', icon: HeartHandshake },
      { id: 'admin', label: 'Home', icon: ShieldCheck },
      { id: 'devotees', label: 'All members', icon: Users },
      { id: 'residencies', label: 'Residencies', icon: Landmark },
      { id: 'attendance', label: 'Check-in', icon: QrCode },
      { id: 'reports', label: 'Reports', icon: BarChart3 },
      { id: 'messages', label: 'Contact requests', icon: Inbox },
      { id: 'activity', label: 'Member activity', icon: Activity },
      { id: 'edit-history', label: 'Edit history', icon: History },
      { id: 'trips-admin', label: 'Manage yatras', icon: Map },
      { id: 'website', label: 'Website content', icon: PanelsTopLeft },
      { id: 'access', label: 'Member access', icon: KeyRound },
    ],
  },
  {
    title: 'About',
    items: [
      { id: 'about', label: 'About FOLK', icon: Info },
      { id: 'gallery', label: 'Gallery', icon: Images },
      { id: 'contact', label: 'Contact', icon: Phone },
    ],
  },
];

// The four tabs always visible at the bottom on phones (the fifth is "More").
export const MOBILE_PRIMARY = {
  devotee: ['dashboard', 'sadhana', 'events', 'trips'],
  staff: ['admin', 'my-members', 'devotees', 'events'],   // staff's Home is the Team dashboard ('admin'), not the member home
  guide: ['my-residency', 'schedule', 'events', 'profile'],
};

/** Navigation the signed-in user may use: role defaults plus whatever an admin granted. */
export const visibleGroups = (user) =>
  [...NAV_GROUPS]
    // Staff work from the Team section, so it comes first; their own pages follow as "Community".
    .sort((a, b) => (STAFF.includes(user?.role) ? Number(b.title === 'Team') - Number(a.title === 'Team') : 0))
    .map((g) => (STAFF.includes(user?.role) && g.title === 'My FOLK' ? { ...g, title: 'Community' } : g))
    .map((g) => ({ ...g, items: g.items.filter((i) => canAccess(user, i.id) && (!i.when || i.when(user)) && !(i.id === 'dashboard' && isResidencyOnlyGuide(user))) }))
    .filter((g) => g.items.length > 0);

export const findNavItem = (id) => {
  for (const g of NAV_GROUPS) {
    const hit = g.items.find((i) => i.id === id);
    if (hit) return hit;
  }
  return null;
};

export const roleLabel = accessRoleLabel;
