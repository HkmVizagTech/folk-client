import { useState, useEffect, useLayoutEffect, useRef, createContext } from 'react';
import { usePathname } from 'next/navigation';
import { auth, db } from '../lib/firebase';
import { 
  onAuthStateChanged, 
  GoogleAuthProvider, 
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signInWithCustomToken,
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from '../lib/pgstore';
import { getSafeProfileImage } from '../lib/imageUtils';
import { callApi } from '../lib/api';
import { ROOT_ADMIN_UID } from '../config';
import { normalizePhone } from '../lib/phone';


export const AuthContext = createContext();

// Pages search engines crawl. Their server-rendered HTML must be the real page, not the loading spinner, so while the
// sign-in check is still running an anonymous visitor already sees (and Googlebot already reads) the public page.
const PUBLIC_PATHS = ['/', '/about', '/programs', '/events', '/trips', '/gallery', '/contact', '/residency'];
const isPublicPath = (p) => !!p && (PUBLIC_PATHS.includes(p) || p.startsWith('/residency/') || p.startsWith('/trip/'));
// Runs before the first paint in the browser (so a returning member never sees the public page flash), and is a plain
// effect during server rendering, where layout effects are not available.
const useBeforePaint = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const readCachedUser = () => {
  try {
    const cached = localStorage.getItem('fast_load_cache');
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Read the profile, retrying transient failures (flaky mobile data, the
// long-polling channel still connecting right after sign-in). Permission
// errors are final and are rethrown immediately.
const getProfileWithRetry = async (uid, attempts = 3) => {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await getDoc(doc(db, 'users', uid));
    } catch (error) {
      if (error.code === 'permission-denied') throw error;
      lastError = error;
      if (i < attempts - 1) await wait(500 * (i + 1));
    }
  }
  throw lastError;
};

// Development-only UI preview: http://localhost:3001/?devUser=devotee
// (or folks_head / admin) renders the app as that role with a fake local
// user, so screens can be designed without signing in. `(process.env.NODE_ENV !== "production")`
// is false in production builds, so Vite drops this entirely there.
const readDevPreviewRole = () => {
  if (!(process.env.NODE_ENV !== "production") || typeof window === 'undefined') return null;
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return null;
  const role = new URLSearchParams(window.location.search).get('devUser');
  return ['devotee', 'folks_head', 'admin'].includes(role) ? role : null;
};

// Dev preview extras (localhost, non-production only): ?devUid=<id> acts as that existing user id,
// ?devResidency=<id> places the preview member in a residency, &devManage=1 grants the schedule right.
const devParam = (k) => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get(k));
const devPreviewUser = (role) => ({
  uid: devParam('devUid') || `dev-${role}`,
  ...(devParam('devResidency') ? { residencyId: devParam('devResidency'), residencyManage: devParam('devManage') === '1' } : {}),
  name: role === 'admin' ? 'Preview Admin' : role === 'folks_head' ? 'Preview Guide' : 'Preview Member',
  email: '', phone: '+919000000000', role, requiresRole: false, streak: 12, score: 240,
  getIdToken: async () => '',
});

export const AuthProvider = ({ children }) => {
  const [devRole, setDevRole] = useState(null);
  useEffect(() => { setDevRole(readDevPreviewRole()); }, []);
  if (devRole) return <DevPreviewProvider devRole={devRole}>{children}</DevPreviewProvider>;
  return <RealAuthProvider>{children}</RealAuthProvider>;
};

// Local testing: acts as `?devUid=<id>`. When that user exists on the (demo) server, their real profile (role, residency,
// schedule right, guide, name) replaces the placeholder, so the menu and pages are exactly what that person would see.
const DevPreviewProvider = ({ devRole, children }) => {
  const [real, setReal] = useState(null);
  const devUid = devParam('devUid') || (typeof window !== 'undefined' ? window.sessionStorage.getItem('folk.devUid') : null);
  useEffect(() => {
    if (!devUid) return undefined;
    let live = true;
    getDoc(doc(db, 'users', devUid)).then((snap) => { if (live) setReal(snap.exists() ? snap.data() : {}); }).catch(() => { if (live) setReal({}); });
    return () => { live = false; };
  }, [devUid]);
  if (devUid && !real) return null; // wait for the profile so the menu does not flash the wrong role
  const base = devPreviewUser(devRole);
  const user = real ? {
    ...base, ...real,
    name: real.name || base.name, phone: real.phone || base.phone, role: real.role || base.role,
    residencyId: real.residencyId || base.residencyId, residencyManage: real.residencyManage === true || base.residencyManage,
    guideId: real.guideId, modules: real.modules,
    managedResidencyIds: Array.isArray(real.managedResidencyIds) ? real.managedResidencyIds : [],
  } : base;
  const noop = async () => {};
  return (
    <AuthContext.Provider value={{
      user, loading: false, loginGoogle: noop, loginEmail: noop,
      registerEmail: noop, resetPassword: noop, sendOTP: noop, verifyOTP: noop,
      logout: () => { window.location.search = ''; }, completeProfile: noop,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

const RealAuthProvider = ({ children }) => {
  // Server render and first client render must match, so the cached session is
  // read after mount (below) instead of in a state initialiser.
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  // Set while signing out: a plain spinner covers the screen so the app never flashes an in-between page before the sign-in.
  const [signingOut, setSigningOut] = useState(false);

  const pathname = usePathname();

  useBeforePaint(() => {
    const cached = readCachedUser();
    if (cached) {
      setUser(cached);
      setLoading(false);
      setProfileLoaded(true);
    }
  }, []);

  const loginGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const loginEmail = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      console.error("Firebase Login Error Details:", {
        code: error.code,
        message: error.message,
        customData: error.customData,
        email: email ? email.substring(0, 3) + '...' : 'none'
      });
      throw error;
    }
  };

  const registerEmail = async (email, password, name) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
  };

  const resetPassword = async (email) => {
    await sendPasswordResetEmail(auth, email);
  };

  // --- Phone OTP via Flaxxa WAPI (no Firebase Blaze plan needed) ---
  // Keeps the pending phone so verify can send it to the server. Server
  // generates the OTP, persists it in Firestore, sends it via WhatsApp,
  // and verifies it — the client never sees the code.
  const otpPhoneRef = useRef(null);

  // Live profile subscription (see the auth effect below).
  const profileUnsubRef = useRef(null);
  const stopProfileWatch = () => {
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }
  };

  const sendOTP = async (phoneNumber) => {
    otpPhoneRef.current = phoneNumber;
    return await callApi('sendOtp', { phone: phoneNumber });
  };

  const verifyOTP = async (otp) => {
    const result = await callApi('verifyOtp', { phone: otpPhoneRef.current, otp });
    otpPhoneRef.current = null;
    // signInWithCustomToken mints a real Firebase Auth session from the
    // server-issued token, so onAuthStateChanged fires as normal.
    await signInWithCustomToken(auth, result.customToken);
  };

  const completeProfile = async (_requestedRole, providedName, providedPhone) => {
    if (!auth.currentUser) return;

    // Every account is created as a plain "devotee" - the only exception is
    // the single hardcoded root admin uid (a real Firebase Auth uid nobody
    // else can spoof). Folks Head / Admin access is granted later by an
    // existing admin, never chosen by the user at signup - this mirrors the
    // firestore.rules `users` create rule, so this write is never rejected,
    // and it means a compromised/modified client can no longer self-assign
    // an elevated role by passing a different value here.
    const isRootAdmin = auth.currentUser.uid === ROOT_ADMIN_UID;
    const assignedRole = isRootAdmin ? 'admin' : 'devotee';

    const userRef = doc(db, 'users', auth.currentUser.uid);
    try {
      const finalName = providedName || auth.currentUser.displayName || 'FOLK member';
      const qrToken = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
      
      const profileData = {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email || '',
        // Phone login already has a verified number; otherwise it is the one typed at sign-up.
        phone: auth.currentUser.phoneNumber || providedPhone || '',
        phoneNormalized: normalizePhone(auth.currentUser.phoneNumber || providedPhone || ''),
        name: finalName,
        photo: getSafeProfileImage(auth.currentUser.photoURL, auth.currentUser.displayName),
        role: assignedRole, 
        qrToken,
        createdAt: serverTimestamp()
      };

      // Optimistic update: Update local state immediately
      const optimisticUser = { ...auth.currentUser, ...profileData, requiresRole: false };
      setUser(optimisticUser);
      localStorage.setItem('fast_load_cache', JSON.stringify(optimisticUser));

      // Fire and forget (or handle in background) to keep UI snappy
      setDoc(userRef, profileData, { merge: true }).catch(err => {
        console.error("Delayed profile save error:", err);
      });
      
      if (providedName && !auth.currentUser.displayName) {
        updateProfile(auth.currentUser, { displayName: finalName }).catch(() => {});
      }
    } catch (error) {
      console.error("Error completing profile:", error);
    }
  };

  const logout = async () => {
    // Back to the sign-in each person came from: an admin to /admin, a devotee (guide) to /devotee, a member to /member.
    // Without this everyone landed on the member login.
    const home = user?.role === 'admin' ? '/admin' : user?.role === 'folks_head' ? '/devotee' : '/member';
    setSigningOut(true);
    try {
      stopProfileWatch();
      await signOut(auth);
      localStorage.removeItem('fast_load_cache');
    } catch (error) {
      console.error("Logout error", error);
    }
    if (typeof window !== 'undefined' && window.location.pathname !== home) window.location.assign(home);
    else setSigningOut(false);
  };

  useEffect(() => {
    // No setLoading(true) here. The full-screen spinner is only for the very
    // first check on page load (the initial `loading` state covers it).
    // Showing it again on sign-in/sign-out unmounted the whole app, which
    // threw away App's "user asked to sign in" state and the login screen's
    // errors — after signing in from a trip page people landed back on the
    // public trip, still being asked to sign in.

    // Put a loaded profile into state + the fast-load cache. One place, so the
    // first read and every later live update agree on the shape.
    const applyProfile = (authUser, userData) => {
      const finalUser = { ...authUser, ...userData, requiresRole: false };
      setUser(finalUser);
      try {
        localStorage.setItem('fast_load_cache', JSON.stringify(finalUser));
      } catch { /* private mode / quota */ }
    };

    // Keep watching users/{uid} after the first read. Roles are granted by an
    // admin from another device, and onAuthStateChanged only fires on sign
    // in/out — so without this a promotion to folks_head or admin (or a
    // demotion) was invisible until the person fully reloaded the app, and the
    // nav kept offering the old set of screens.
    const watchProfile = (authUser) => {
      stopProfileWatch();
      profileUnsubRef.current = onSnapshot(
        doc(db, 'users', authUser.uid),
        (snap) => { if (snap.exists()) applyProfile(authUser, snap.data()); },
        (watchError) => {
          // Losing the live view must never sign anyone out; the profile we
          // already have stays valid and the server still decides every read.
          console.warn('Profile watch stopped:', watchError?.message);
        }
      );
    };

    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      stopProfileWatch();
      if (authUser) {
        try {
          const userDoc = await getProfileWithRetry(authUser.uid);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            let liveRole = userData.role;

            // Auto-generate qrToken if missing. Best effort: a failed write
            // must not stop the person from being signed in.
            if (!userData.qrToken) {
              const newToken = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
              try {
                await setDoc(doc(db, 'users', authUser.uid), { qrToken: newToken }, { merge: true });
                userData.qrToken = newToken;
              } catch (tokenError) {
                console.error('qrToken save failed:', tokenError);
              }
            }

            if (authUser.uid === ROOT_ADMIN_UID && liveRole !== 'admin') {
              // Its own try: if the rules reject the promotion, this used to
              // throw out of the whole profile load and leave the owner
              // stuck on the "complete your profile" screen.
              try {
                await setDoc(doc(db, 'users', authUser.uid), { role: 'admin' }, { merge: true });
                liveRole = 'admin';
              } catch (promoteError) {
                console.error('Root admin promotion failed:', promoteError);
              }
            }
            applyProfile(authUser, { ...userData, role: liveRole });
            watchProfile(authUser);
          } else {
            // No profile row yet: this account must finish signing up. Drop any
            // fast_load_cache from an earlier session - it would otherwise be
            // replayed as `user` (with its old role) on the next page load,
            // before onAuthStateChanged had a chance to contradict it.
            localStorage.removeItem('fast_load_cache');
            setUser({ ...authUser, requiresRole: true });
            watchProfile(authUser);
          }
        } catch (error) {
          if (error.code === 'permission-denied') {
            localStorage.removeItem('fast_load_cache');
            setUser({ ...authUser, requiresRole: true });
          } else {
            // The profile couldn't be loaded (network/offline). Previously
            // `user` stayed null, so a person Firebase had just signed in
            // was shown as signed out. Use their cached profile if it is
            // theirs, otherwise a minimal signed-in user; the Firestore
            // rules still decide what they may actually do.
            console.error("Auth Firestore Error:", error);
            const cached = readCachedUser();
            setUser(cached && cached.uid === authUser.uid
              ? cached
              : { ...authUser, role: 'devotee', requiresRole: false, profileUnavailable: true });
            // That fallback is a guess, not an answer. Keep watching so the
            // real profile (and real role) replaces it as soon as the network
            // comes back, instead of pinning staff to 'devotee' until reload.
            watchProfile(authUser);
          }
        } finally {
          setProfileLoaded(true);
        }
      } else {
        setUser(null);
        setProfileLoaded(true);
        localStorage.removeItem('fast_load_cache');
      }
      setLoading(false);
    });
    return () => { stopProfileWatch(); unsubscribe(); };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading: loading || (!user && !profileLoaded), loginGoogle, loginEmail, registerEmail, resetPassword, sendOTP, verifyOTP, logout, completeProfile }}>
      {(signingOut || ((loading || (!user && !profileLoaded)) && !(isPublicPath(pathname) && !user))) ? (
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-saffron border-t-transparent rounded-full animate-spin" />
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};
