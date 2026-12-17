import React, { useEffect } from 'react'
import { Mail, Phone } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useLoginFlow } from './hooks/useLoginFlow'
import { PHONE_AUTH_ENABLED } from './lib/authErrors'
import AuthShell from './components/AuthShell'
import AuthAlert from './components/AuthAlert'
import Segmented from './components/Segmented'
import GoogleButton from './components/GoogleButton'
import EmailForm from './components/EmailForm'
import PhoneForm from './components/PhoneForm'
import ResetForm from './components/ResetForm'
import ProfileStep from './components/ProfileStep'

const METHODS = [
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'phone', label: 'Phone', icon: Phone },
]
const MODES = [
  { id: 'login', label: 'Log in' },
  { id: 'signup', label: 'Sign up' },
]

/**
 * `variant="devotee"` is the sign-in for FOLK devotees (guides): an admin creates their account, so there is no
 * sign-up and no Google button (which would create a new member profile). Google is for members only. They sign in with the number or email the
 * admin registered.
 */
const Login = ({ variant = 'member' }) => {
  const flow = useLoginFlow()
  const { logout } = useAuth()
  const devotee = variant === 'devotee'
  useEffect(() => {
    if (devotee) { flow.setMode(false); if (PHONE_AUTH_ENABLED) flow.selectMethod('phone') }
    // Members start on "phone number + SMS code" (sign up or log in); email and password, and Google, are the other ways in.
    else if (PHONE_AUTH_ENABLED) flow.selectMethod('phone')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devotee])
  const { user, error, message, authMethod, selectMethod, isSignUp, setMode, isForgotPassword, otpSent, loading, googleAuth } = flow

  if (user?.requiresRole && devotee) {
    return (
      <AuthShell title="No devotee account found" description="This sign-in is for devotees an admin has added.">
        <p className="text-[15px] leading-relaxed text-ink-muted">We could not find a devotee account for this login. Ask an admin to add you with the same mobile number or email, then sign in again.</p>
        <button type="button" onClick={logout} className="mt-5 w-full rounded-full bg-saffron-100 px-6 py-3 text-[15px] font-semibold text-ink">Sign out</button>
      </AuthShell>
    )
  }
  if (user?.requiresRole) {
    return (
      <AuthShell title="Welcome, Devotee" description="Confirm your account to continue your journey.">
        <AuthAlert error={error} message={message} />
        <ProfileStep flow={flow} />
      </AuthShell>
    )
  }

  const showChooser = !otpSent && !isForgotPassword
  const form = isForgotPassword ? <ResetForm flow={flow} /> : authMethod === 'email' ? <EmailForm flow={flow} /> : <PhoneForm flow={flow} />

  return (
    <AuthShell
      title={devotee ? 'Devotee sign-in' : isSignUp ? 'Create your account' : 'Welcome back'}
      description={devotee ? 'Your account is created by an admin. Sign in with the mobile number or email they registered.' : isSignUp ? 'Join the FOLK Vizag devotee community.' : 'Sign in to continue your spiritual journey.'}
      footer={<>Access is governed by our <span className="font-semibold text-saffron-dark">Privacy Terms</span> and <span className="font-semibold text-saffron-dark">Ethical Guidelines</span>.</>}
    >
      <AuthAlert error={error} message={message} />
      {showChooser && (
        <div className="mb-5 space-y-3">
          {PHONE_AUTH_ENABLED && <Segmented label="Sign-in method" items={METHODS} value={authMethod} onChange={selectMethod} />}
          {!devotee && <Segmented label="Account mode" items={MODES} value={isSignUp ? 'signup' : 'login'} onChange={(id) => setMode(id === 'signup')} />}
        </div>
      )}
      {form}
      {showChooser && !devotee && <GoogleButton onClick={googleAuth} disabled={loading} />}
    </AuthShell>
  )
}

export default Login
