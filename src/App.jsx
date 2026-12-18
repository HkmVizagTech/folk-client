'use client'
import React, { Suspense, startTransition, useState, useEffect, useCallback, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import MainLayout from './components/layout/MainLayout'
import { lazyPage, preloadPages } from './lib/lazyPage'
const AdminDashboard = lazyPage(() => import('./features/admin-dashboard'))
const AdminSetup = lazyPage(() => import('./features/auth').then((m) => ({ default: m.AdminSetup })))
const AdminLogin = lazyPage(() => import('./features/auth').then((m) => ({ default: m.AdminLogin })))
const AdminAccessDenied = lazyPage(() => import('./features/auth').then((m) => ({ default: m.AdminAccessDenied })))
const Events = lazyPage(() => import('./features/events'))
const SadhanaTracker = lazyPage(() => import('./features/sadhana'))
const MemberHome = lazyPage(() => import('./features/home'))
const MyMembers = lazyPage(() => import('./features/my-members'))
const Courses = lazyPage(() => import('./features/courses'))
const AccessControl = lazyPage(() => import('./features/access-control'))
const Reports = lazyPage(() => import('./features/reports'))
const Accommodation = lazyPage(() => import('./features/accommodation'))
const Hostels = lazyPage(() => import('./features/hostels'))
const Attendance = lazyPage(() => import('./features/attendance'))
import Login from './features/auth'
const Landing = lazyPage(() => import('./features/landing'))
const Devotees = lazyPage(() => import('./features/devotees'))
const SevaDashboard = lazyPage(() => import('./features/seva'))
const Profile = lazyPage(() => import('./features/profile'))
const About = lazyPage(() => import('./features/about'))
const MemberProfile = lazyPage(() => import('./features/member-profile'))
const Trips = lazyPage(() => import('./features/trips'))
const TripDetail = lazyPage(() => import('./features/trip-detail'))
const TripsAdmin = lazyPage(() => import('./features/trips-admin'))
const Gallery = lazyPage(() => import('./features/gallery'))
const Contact = lazyPage(() => import('./features/contact'))
const Donate = lazyPage(() => import('./features/donate'))
const WeeklySchedule = lazyPage(() => import('./features/weekly-schedule'))
const Residencies = lazyPage(() => import('./features/residencies'))
const ContactRequests = lazyPage(() => import('./features/contact-requests'))
import ActivityPing from './features/member-activity/ActivityPing'
const MemberActivity = lazyPage(() => import('./features/member-activity'))
const EditHistory = lazyPage(() => import('./features/edit-history'))
const SiteContent = lazyPage(() => import('./features/site-content'))
const MyResidency = lazyPage(() => import('./features/my-residency'))
const Stay = lazyPage(() => import('./features/rent'))
import { PUBLIC_PAGES, PublicLayout } from './features/site'
import { useAuth } from './hooks/useAuth'
import UserRoleGuard from './components/auth/UserRoleGuard'
import ModuleLocked from './components/auth/ModuleLocked'
import { canAccess, isSelfGuarded, isResidencyOnlyGuide, residencyIdsOf } from './lib/access/modules'
import ScanningOverlay from './components/qr/ScanningOverlay'

// Map every app "tab" to a real URL path. This is what makes links like
// /admin, /events, /hostels actually open their pages instead of reloading
// the home screen.
const TAB_TO_PATH = {
  admin: '/admin',
  access: '/access',
  'admin-setup': '/createadmin',
  devotees: '/devotees',
  'my-members': '/my-members',
  courses: '/courses',
  reports: '/reports',
  messages: '/messages',
  activity: '/activity',
  'edit-history': '/edit-history',
  events: '/events',
  dashboard: '/',
  sadhana: '/sadhana',
  accommodation: '/accommodation',
  hostels: '/hostels',
  attendance: '/attendance',
  seva: '/seva',
  profile: '/profile',
  about: '/about',
  trips: '/trips',
  'trips-admin': '/trips/manage',
  gallery: '/gallery',
  calendar: '/calendar',
  schedule: '/schedule',
  contact: '/contact',
  donate: '/donate',
  programs: '/programs',
  residency: '/residency',
  residencies: '/residencies',
  website: '/website',
  'my-residency': '/my-residency',
  stay: '/stay',
  home: '/home',
};

// Longer paths first so /admin-setup isn't matched by /admin.
const PATH_TO_TAB = Object.fromEntries(
  Object.entries(TAB_TO_PATH)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([tab, path]) => [path, tab])
);


// Every other route is an exact match, but each trip gets its own landing page
// at /trip/<slug> (e.g. /trip/vrindavan2026), so that one prefix is matched
// dynamically and the slug travels alongside the tab.
const TRIP_DETAIL_PREFIX = '/trip/';

const tripSlugFromPath = (path) => {
  if (!path.startsWith(TRIP_DETAIL_PREFIX)) return null;
  const slug = path.slice(TRIP_DETAIL_PREFIX.length).replace(/\/+$/, '');
  return slug ? decodeURIComponent(slug) : null;
};

const MEMBER_PREFIX = '/members/';
const memberIdFromPath = (path) => {
  if (!path.startsWith(MEMBER_PREFIX)) return null;
  const id = path.slice(MEMBER_PREFIX.length).replace(/\/+$/, '');
  return id ? decodeURIComponent(id) : null;
};

const pathToTab = (path) =>
  (memberIdFromPath(path) ? 'member-profile' : null) ||
  (tripSlugFromPath(path) ? 'trip-detail' : null) ||
  PATH_TO_TAB[path] ||
  PATH_TO_TAB[path + '/'] ||
  'dashboard';

const tabToPath = (tab) => TAB_TO_PATH[tab] || '/';

const Fallback = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-saffron border-t-transparent rounded-full animate-spin" />
  </div>
)

function App() {
  const { user, loading } = useAuth()
  const router = useRouter()
  // The URL is the single source of truth for which screen is open.
  const pathname = usePathname() || '/'
  const activeTab = pathToTab(pathname)
  const tripSlug = tripSlugFromPath(pathname)
  const memberId = memberIdFromPath(pathname)
  // Cached-session hint, read after mount so server and client markup agree.
  const [showLanding, setShowLanding] = useState(true)
  useEffect(() => {
    try { setShowLanding(!localStorage.getItem('fast_load_cache')) } catch { /* private mode */ }
  }, [])
  const [globalScanner, setGlobalScanner] = useState({ isOpen: false, mode: 'attendance' });
  // Set when a public page (trips list / trip detail) asks for sign-in. While
  // true, the Login view replaces the public page; after a successful login
  // the user lands straight back on the same trip, now able to register.
  const [forceLogin, setForceLogin] = useState(false);

  const setActiveTab = useCallback((tab, opts) => {
    setForceLogin(false)
    const path = tabToPath(tab)
    startTransition(() => { if (opts?.replace) router.replace(path); else router.push(path) })
  }, [router]);

  // Open one trip's landing page at /trip/<slug>.
  const openTrip = useCallback((slug) => {
    if (!slug) return;
    setForceLogin(false)
    startTransition(() => { router.push(`${TRIP_DETAIL_PREFIX}${encodeURIComponent(slug)}`) })
  }, [router]);

  // The sign-in request has been served once someone is signed in; clear it
  // so signing out later on a trip page shows the trip again, not the login.
  useEffect(() => {
    if (user) setForceLogin(false);
  }, [user]);

  // Only intervene on the root path: land staff on the Command Center. Any
  // deep link (/admin, /createadmin, /hostels, ...) always wins so it never
  // bounces back to the home page. Non-admin users reaching an admin URL are
  // handled inside the pages themselves (AdminSetup explains access).
  //
  // This is a once-per-sign-in landing decision, not a rule. `user` is a new
  // object whenever the profile changes (a sadhana log bumps streak/score, an
  // admin changes a role), and re-running it then yanked a staff member off
  // the Home tab back to the Command Center mid-session.
  const landedForUid = useRef(null);
  useEffect(() => {
    if (!user) { landedForUid.current = null; return; }
    // Keyed on the role too, so an actual promotion/demotion still re-lands.
    const key = `${user.uid}:${user.role || ''}`;
    if (landedForUid.current === key) return;
    landedForUid.current = key;
    const fromUrl = pathToTab(pathname);
    const isStaff = user.role === 'folks_head' || user.role === 'admin';
    if (fromUrl === 'dashboard') {
      setActiveTab(isStaff ? 'admin' : isResidencyOnlyGuide(user) && user.residencyId ? 'my-residency' : 'dashboard', { replace: true })
    }
  }, [user, setActiveTab, pathname]);

  // While that landing redirect is pending (we are on "/" but about to move to the staff home), do not mount the
  // member dashboard first: it fired a whole set of requests and flashed on screen, and then the page "refreshed"
  // a second time when the real home loaded.
  const landingTarget = user
    ? (user.role === 'folks_head' || user.role === 'admin' ? 'admin' : isResidencyOnlyGuide(user) && user.residencyId ? 'my-residency' : 'dashboard')
    : 'dashboard'
  const landingPending = !!user && pathToTab(pathname) === 'dashboard' && landingTarget !== 'dashboard' && landedForUid.current !== `${user.uid}:${user.role || ''}`

  useEffect(() => { if (user) preloadPages() }, [user])

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-saffron border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    // The admin portal has its own dedicated sign-in screen. Administrators
    // always enter through /admin — never through the member login below.
    if (pathname === '/admin') {
      return <AdminLogin />
    }
    // Devotees (guides) are created by an admin, so they get a sign-in with no sign-up.
    if (pathname === '/devotee') {
      return <Login variant="devotee" />
    }
    // FOLK members sign in, or sign up with their mobile number, straight from here.
    if (pathname === '/member') {
      return <Login />
    }
    const tabFromUrl = pathToTab(pathname);
    const publicPath = pathname.replace(/\/+$/, '') || '/'
    const PublicPageView = PUBLIC_PAGES[publicPath]
    // Public website: home at the root (only without a cached session) plus
    // one page per topic. All of them share the site header and footer.
    if (!forceLogin && PublicPageView) {
      const login = () => setForceLogin(true)
      return (
        <PublicLayout path={publicPath} onLoginClick={login}>
          <PublicPageView onLoginClick={login} />
        </PublicLayout>
      )
    }
    if (!forceLogin && showLanding && tabFromUrl === 'dashboard') {
      return (
        <PublicLayout path="/" onLoginClick={() => setShowLanding(false)}>
          <Landing onLoginClick={() => setShowLanding(false)} />
        </PublicLayout>
      )
    }
    // Trip pages are public on purpose: a /trip/<slug> link is meant to be
    // shared on WhatsApp, so it must open for someone with no account. The
    // Firestore rules allow reading `trips` publicly; registering still
    // requires signing in, so every "Sign in" button on these pages swaps to
    // the Login view (forceLogin). The URL is left untouched on purpose: once
    // authenticated, the same /trip/<slug> re-renders inside the app shell
    // with the registration form unlocked — no redirect needed.
    if (!forceLogin && (tabFromUrl === 'trips' || tabFromUrl === 'trip-detail')) {
      return (
        <>
          {tabFromUrl === 'trip-detail'
            ? <TripDetail slug={tripSlug} openTrip={openTrip} setActiveTab={setActiveTab} onLoginClick={() => setForceLogin(true)} isPublicView />
            : <Trips openTrip={openTrip} setActiveTab={setActiveTab} onLoginClick={() => setForceLogin(true)} isPublicView />}
        </>
      )
    }
    // Every other path (including /admin and /createadmin) shows the login
    // form with username + password. Admin routes are protected, just like
    // the firewall rules: you must sign in before you can manage anything.
    return <Login />
  }

  if (user.requiresRole) {
    // Keep the admin portal self-contained even mid-profile-setup.
    return pathname === '/admin' ? <AdminLogin /> : <Login variant={pathname === '/devotee' ? 'devotee' : 'member'} />
  }

  // The public website, for a signed-in person who clicked the logo. The header's button takes them back to their app.
  if (pathname.replace(/\/+$/, '') === '/home') {
    const backToApp = () => setActiveTab('dashboard')
    return (
      <PublicLayout path="/" onLoginClick={backToApp} signedIn>
        <Landing onLoginClick={backToApp} />
      </PublicLayout>
    )
  }

  const renderContent = () => {
    const isStaff = user && (user.role === 'folks_head' || user.role === 'admin');
    if (!isSelfGuarded(activeTab) && !canAccess(user, activeTab)) return <ModuleLocked tab={activeTab} setActiveTab={setActiveTab} />
    switch(activeTab) {
      case 'access':
        return <UserRoleGuard allowedRoles={['admin']}><AccessControl /></UserRoleGuard>
      case 'admin-setup':
        return <AdminSetup setActiveTab={setActiveTab} />
      case 'my-members':
        return <UserRoleGuard allowedRoles={['admin', 'folks_head']}><MyMembers /></UserRoleGuard>
      case 'courses':
        return <Courses />
      case 'reports':
        return <UserRoleGuard allowedRoles={['admin', 'folks_head']}><Reports /></UserRoleGuard>
      case 'devotees': 
        return <UserRoleGuard allowedRoles={['admin', 'folks_head']}><Devotees /></UserRoleGuard>
      case 'events': 
        return <Events initialView="list" />
      case 'dashboard': 
        return <MemberHome setActiveTab={setActiveTab} />
      case 'sadhana':
        return <SadhanaTracker />
      case 'accommodation':
        return <Accommodation />
      case 'hostels':
        return <Hostels />
      case 'attendance': 
        return (
          <UserRoleGuard allowedRoles={['admin', 'folks_head']}>
            <Attendance 
              onOpenScanner={(mode) => setGlobalScanner({ isOpen: true, mode })} 
            />
          </UserRoleGuard>
        )
      case 'seva':
        return <SevaDashboard />
      case 'schedule':
        return <WeeklySchedule />
      case 'website':
        return <UserRoleGuard allowedRoles={['admin']}><SiteContent setActiveTab={setActiveTab} /></UserRoleGuard>
      case 'messages':
        return <UserRoleGuard allowedRoles={['admin']}><ContactRequests /></UserRoleGuard>
      case 'activity':
        return <UserRoleGuard allowedRoles={['admin']}><MemberActivity /></UserRoleGuard>
      case 'edit-history':
        return <UserRoleGuard allowedRoles={['admin']}><EditHistory /></UserRoleGuard>
      case 'residencies':
        return <UserRoleGuard allowedRoles={['admin']}><Residencies /></UserRoleGuard>
      case 'my-residency':
        return residencyIdsOf(user).length ? <MyResidency user={user} /> : <ModuleLocked tab="my-residency" setActiveTab={setActiveTab} />
      case 'stay':
        return <Stay />
      case 'member-profile':
        return <UserRoleGuard allowedRoles={['admin', 'folks_head']}><MemberProfile memberId={memberId} setActiveTab={setActiveTab} /></UserRoleGuard>
      case 'profile':
        return <Profile />
      case 'about':
        return <About />
      case 'trips':
        return <Trips openTrip={openTrip} setActiveTab={setActiveTab} />
      case 'trip-detail':
        return <TripDetail slug={tripSlug} setActiveTab={setActiveTab} openTrip={openTrip} />
      case 'trips-admin':
        return (
          <UserRoleGuard allowedRoles={['admin', 'folks_head']}>
            <TripsAdmin setActiveTab={setActiveTab} openTrip={openTrip} />
          </UserRoleGuard>
        )
      case 'gallery':
        return <Gallery />
      case 'calendar':
        return <Events initialView="calendar" />
      case 'contact':
        return <Contact />
      case 'donate':
        return <Donate />
      case 'programs':
      case 'residency': {
        const View = PUBLIC_PAGES[tabToPath(activeTab)]
        return <View onLoginClick={() => setActiveTab('dashboard')} />
      }
      case 'admin':
        // The dedicated admin portal: staff get the Command Center, a signed-in
        // member gets a clear access notice (with the one-time first-admin
        // bootstrap for a fresh site). No dead-end redirects.
        return isStaff ? (
          <AdminDashboard 
            setActiveTab={setActiveTab} 
            onOpenScanner={(mode) => setGlobalScanner({ isOpen: true, mode })}
          />
        ) : (
          <AdminAccessDenied />
        )
      default: 
        return (
          <UserRoleGuard allowedRoles={['admin', 'folks_head']}>
            <AdminDashboard 
              setActiveTab={setActiveTab} 
              onOpenScanner={(mode) => setGlobalScanner({ isOpen: true, mode })}
            />
          </UserRoleGuard>
        )
    }
  }

  return (
    <MainLayout activeTab={activeTab === 'calendar' ? 'events' : activeTab} setActiveTab={setActiveTab}>
      {landingPending ? <Fallback /> : renderContent()}
      {user && <ActivityPing uid={user.uid || user.id} />}
      <ScanningOverlay 
        isOpen={globalScanner.isOpen}
        onClose={() => setGlobalScanner({ ...globalScanner, isOpen: false })}
        initialMode={globalScanner.mode}
      />
    </MainLayout>
  )
}

const AppWithSuspense = () => (
  <Suspense fallback={<Fallback />}>
    <App />
  </Suspense>
)

export default AppWithSuspense
