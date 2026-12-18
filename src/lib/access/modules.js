/**
 * Who can open which section of the app.
 *
 *   core       everyone signed in (home, profile, public info)
 *   default    members get these unless an admin turns them off
 *   grantable  members only get these when an admin switches them on
 *   staff      FOLK guides and admins
 *   admin      admins only
 *
 * `user.modules` (set by an admin in Access control, enforced by the server's
 * users policy) lists the default + grantable sections a member may open.
 * When it is missing the member simply gets the defaults.
 */
export const TIERS = {
  dashboard: 'core', schedule: 'core', 'my-residency': 'core', stay: 'core', profile: 'core', about: 'core', contact: 'core', gallery: 'core',
  sadhana: 'default', events: 'default', seva: 'default', hostels: 'default',
  courses: 'grantable', trips: 'default', accommodation: 'grantable', donate: 'grantable',
  admin: 'staff', 'my-members': 'staff', devotees: 'staff', attendance: 'staff', reports: 'staff', 'trips-admin': 'staff',
  access: 'admin', messages: 'admin', activity: 'admin', 'edit-history': 'admin', residencies: 'admin', website: 'admin',
};

// Tabs that guard themselves (bootstrap / denial screens) or are pseudo-tabs of another module.
const ALIAS = { 'trip-detail': 'trips', programs: 'about', residency: 'hostels', calendar: 'events' };
// Admins and guides run the community: the public About and Contact pages are for visitors and members.
const STAFF_HIDDEN = ['sadhana', 'donate', 'attendance', 'about', 'contact'];
const SELF_GUARDED = ['admin', 'admin-setup'];

/** Screens that explain access themselves (first-admin bootstrap, denial notice): no generic lock screen. */
export const isSelfGuarded = (tab) => SELF_GUARDED.includes(tab);

// FOLK guides, and members an admin lets run a residency, look after other people's progress. Their menu and screens are
// about the people and the residency, not their own practice, so the personal sections are closed to them (admins keep all).
export const PERSONAL = ['sadhana', 'seva', 'courses', 'trips', 'accommodation', 'donate'];
export const isStaffRole = (user) => user?.role === 'folks_head' || user?.role === 'admin';
export const isGuide = (user) => user?.role === 'folks_head' || user?.residencyManage === true;
/** A residency preacher who is not staff: member home (japa, streak) is not for them, My residency is their home. */
export const isResidencyOnlyGuide = (user) => !isStaffRole(user) && user?.residencyManage === true;

export const MEMBER_ROLES = ['devotee', 'volunteer'];

/** Saved in `user.modules` when an admin switches Yatras off for one member. */
export const NO_TRIPS = '!trips';

export const defaultModules = () => Object.keys(TIERS).filter((id) => TIERS[id] === 'default');
export const grantableIds = () => Object.keys(TIERS).filter((id) => ['default', 'grantable'].includes(TIERS[id]));

/** The sections a member currently has (before core), honouring an admin's explicit list. */
export const grantedModules = (user) => {
  const explicit = Array.isArray(user?.modules);
  const list = explicit ? user.modules : defaultModules();
  const granted = list.filter((id) => grantableIds().includes(id));
  // Yatras used to be open to every member, so an older explicit list never named it. It stays on until an admin
  // switches it off, which is saved as the marker NO_TRIPS (a normal list cannot say "off" for something it never held).
  if (explicit && !list.includes(NO_TRIPS) && !granted.includes('trips')) granted.push('trips');
  return granted;
};

export const canAccess = (user, tab) => {
  if (!user) return false;
  if (tab === 'admin-setup') return true;
  const id = ALIAS[tab] || tab;
  const tier = TIERS[id];
  if (user.role !== 'admin' && isGuide(user) && PERSONAL.includes(id)) return false;
  // Admins and devotees (guides) look after people; they keep no japa log or donations of their own and don't run the QR scanner.
  if ((user.role === 'admin' || user.role === 'folks_head') && STAFF_HIDDEN.includes(id)) return false;
  if (!tier || tier === 'core') return true;
  if (user.role === 'admin') return true;
  if (user.role === 'folks_head') return tier !== 'admin';
  if (tier === 'staff' || tier === 'admin') return false;
  return grantedModules(user).includes(id);
};

export const roleLabel = (role) =>
  role === 'admin' ? 'Admin' : role === 'folks_head' ? 'Devotee' : role === 'volunteer' ? 'Volunteer' : 'FOLK member';

/** Every residency this person belongs to or runs (a FOLK guide can run several). */
export const residencyIdsOf = (user) => {
  const ids = new Set(Array.isArray(user?.managedResidencyIds) ? user.managedResidencyIds : [])
  if (user?.residencyId) ids.add(user.residencyId)
  return [...ids]
}
