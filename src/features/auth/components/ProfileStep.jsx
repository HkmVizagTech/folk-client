import React from 'react'
import { ArrowRight, CheckCircle2, Phone, Users } from 'lucide-react'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { cn } from '../../../lib/utils'
import IconInput from './IconInput'

const ROLES = [
  { id: 'devotee', title: 'FOLK member', desc: 'Log sadhana, track attendance, and join events.', icon: Users },
]

/** Post-sign-in step: confirm the role before entering the app. */
const ProfileStep = ({ flow }) => {
  const { selectedRole, setSelectedRole, loading, finishProfile, phone, setPhone } = flow
  const { logout, user } = useAuth()
  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label="Account type" className="grid gap-3">
        {ROLES.map(({ id, title, desc, icon: Icon }) => {
          const active = selectedRole === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelectedRole(id)}
              className={cn(
                'flex items-start gap-4 rounded-2xl border-2 p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron',
                active ? 'border-saffron bg-saffron-50' : 'border-line bg-paper hover:border-marigold/60',
              )}
            >
              <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', active ? 'bg-white text-saffron shadow-sm' : 'bg-white text-ink-muted')}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="flex items-center justify-between">
                  <span className="font-display text-[17px] font-semibold text-ink">{title}</span>
                  {active && <CheckCircle2 size={18} className="text-saffron" aria-hidden="true" />}
                </span>
                <span className="mt-0.5 block text-[14px] text-ink-muted">{desc}</span>
              </span>
            </button>
          )
        })}
      </div>
      {!user?.phoneNumber && (
        <IconInput id="profile-phone" icon={Phone} label="Mobile number" type="tel" placeholder="+91 98765 43210" autoComplete="tel"
          value={phone} onChange={(e) => setPhone(e.target.value)} />
      )}
      <Button size="lg" className="w-full" loading={loading} disabled={!selectedRole} onClick={finishProfile}>
        Enter application <ArrowRight size={18} aria-hidden="true" />
      </Button>
      <button type="button" onClick={logout} className="w-full text-center text-[14px] font-semibold text-ink-muted underline-offset-4 hover:text-ink hover:underline">Not now: sign out and view the website</button>
      <p className="text-center text-[13px] text-ink-muted">Devotee and Admin accounts are created by an admin. This sign-up is for FOLK members.</p>
    </div>
  )
}

export default ProfileStep
