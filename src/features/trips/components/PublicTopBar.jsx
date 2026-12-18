import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui'

/** Top bar for logged-out visitors, where the app shell is not mounted. `action` is an optional primary button (Reserve). */
const PublicTopBar = ({ onLoginClick, action = null }) => {
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  // The sign-in screen loads on demand: show a spinner at once so the tap never feels ignored.
  const signIn = () => {
    setBusy(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setBusy(false), 8000)
    onLoginClick?.()
  }
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-3 px-4 sm:h-[70px] sm:px-6 lg:px-8 2xl:px-12">
        <a href="/" className="flex shrink-0 items-center" aria-label="FOLK Vizag home">
          <img src="/folk_logo_blue.png" alt="FOLK Vizag" className="h-11 w-auto max-w-full object-contain sm:h-12" />
        </a>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {action}
          <Button variant={action ? 'secondary' : 'dark'} onClick={signIn} loading={busy} className={action ? 'h-10 px-4 sm:h-11' : ''}>Sign in</Button>
        </div>
      </div>
    </header>
  )
}

export default PublicTopBar
